import { OutputLimitError } from '../media/audio-output';
import type { Request, Response } from './task';
import { capabilities, extract, ExtractionError, inspect, withVideoAudio } from './media';

let controller: AbortController;
const send = (response: Response) => self.postMessage(response);
async function run(request: Request, signal: AbortSignal) {
  if (request.type === 'capabilities') return capabilities();
  if (request.type === 'inspect') return withVideoAudio(request.file, inspect);
  return withVideoAudio(request.file, (input, tracks) =>
    extract(input, tracks, request.trackId, request.spec, request.budget, signal,
      value => send({ type: 'progress', value })));
}

self.onmessage = ({ data }: MessageEvent<Request | 'cancel'>) => {
  if (data === 'cancel') {
    controller.abort();
    return;
  }
  controller = new AbortController();
  void run(data, controller.signal).then(
    value => send({ type: 'done', value }),
    error => send({ type: 'error', code: error instanceof ExtractionError ? error.code
      : error instanceof OutputLimitError ? 'outputSize'
      : data.type === 'inspect' ? 'invalid' : data.type === 'capabilities' ? 'worker' : data.spec.original ? 'copy' : 'encode' }),
  );
};
