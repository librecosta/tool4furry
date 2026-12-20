import type { Request, Reply } from './inpaint.worker';
import type { ResourceProgress } from '../image/onnx-assets';
import { snapshot, type Context, type Engine, type Frame, type Pixels } from './repair';

type Task = {
  source: Frame;
  engine: Engine;
  context: Context;
  progress: (value?: ResourceProgress) => void;
  resolve: (rgb: Pixels) => void;
  reject: (error: Error) => void;
};

export class RepairClient {
  private worker?: Worker;
  private cpu = false;
  private id = 0;
  private task?: Task;

  run(source: Frame, engine: Engine, context: Context, progress: Task['progress']) {
    if (this.task) throw new Error('busy');
    return new Promise<Pixels>((resolve, reject) => {
      this.task = { source, engine, context, progress, resolve, reject };
      this.start(this.task);
    });
  }

  private start(task: Task) {
    try {
      const job = snapshot(task.source, task.engine, task.context);
      const worker = this.worker ??= this.connect();
      worker.postMessage({ job, id: ++this.id, cpu: this.cpu } satisfies Request, [job.rgba.buffer, job.mask.buffer]);
    } catch {
      this.cancel('failed');
    }
  }

  // Worker handlers outlive completed jobs. Never capture an old image here.
  private connect() {
    const worker = new Worker(new URL('./inpaint.worker.ts', import.meta.url), { type: 'module' });
    const retry = () => {
      this.release();
      this.cpu = true;
      // Retry from the untouched frame, including earlier committed repairs.
      if (this.task) {
        this.task.progress();
        this.start(this.task);
      }
    };
    worker.onerror = worker.onmessageerror = () => {
      if (worker !== this.worker) return;
      if (!this.cpu && this.task?.engine === 'ai') retry();
      else this.cancel('failed');
    };
    worker.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (worker !== this.worker) return;
      if (data.type === 'fallback') return retry();
      const task = this.task;
      if (data.id !== this.id || !task) return;
      if (data.type === 'progress') return task.progress(data.progress);
      this.task = undefined;
      if (data.type === 'done') task.resolve(data.rgb);
      else {
        if (data.reason === 'resources' || data.reason === 'failed') this.release();
        task.reject(new Error(data.reason));
      }
    };
    return worker;
  }

  private release() {
    this.worker?.terminate();
    this.worker = undefined;
  }

  cancel(reason = 'cancelled') {
    this.release();
    this.task?.reject(new Error(reason));
    this.task = undefined;
  }
}
