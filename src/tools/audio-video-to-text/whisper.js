// Served unchanged as a classic Worker. The embedded Emscripten runtime
// spawns pthreads from self.location.href, including the pinned runtime hash.
var Module;
const version = location.search.slice(1);
if (!/^[0-9a-f]{64}$/.test(version)) throw new Error('Missing Whisper runtime');
const runtime = '/__asr/immutable/' + version + '/main.js';

if (self.name === 'em-pthread') {
  importScripts(runtime);
} else {
  let context, report, abort;
  const print = line => report?.(String(line));
  const seconds = value => value.split(':').reduce((time, part) => time * 60 + Number(part), 0);

  async function init(weights) {
    await new Promise((resolve, reject) => {
      abort = reject;
      Module = { print, printErr: print, onRuntimeInitialized: resolve, onAbort: reason => abort(reason) };
      importScripts(runtime);
    });
    Module.FS_createDataFile('/', 'asr.bin', weights, true, true);
    try {
      context = Module.init('/asr.bin');
      if (!context) throw new Error('Whisper initialization failed');
    } finally {
      Module.FS_unlink('/asr.bin');
    }
  }

  async function infer(samples, language) {
    const segments = [];
    let detected;
    try {
      await new Promise((resolve, reject) => {
        abort = reject;
        report = line => {
          const match = line.match(/^\[(\d+:\d\d:\d\d\.\d+) --> (\d+:\d\d:\d\d\.\d+)\]  (.*)$/);
          if (match) {
            const start = seconds(match[1]), end = seconds(match[2]);
            if (end < start || start < (segments.at(-1)?.start ?? 0)) return reject(new Error('Invalid segment'));
            segments.push({ start, end, text: match[3] });
          }
          const lang = line.match(/auto-detected language:\s*([a-z]+)\s*\(p =/);
          if (lang) detected = lang[1];
          if (/whisper_full.*(failed|error)/i.test(line)) reject(new Error(line));
          if (/whisper_print_timings:.*total time/.test(line)) resolve();
        };
        const threads = Math.min(4, Math.max(1, navigator.hardwareConcurrency - 1));
        const code = Module.full_default(context, samples, language, threads, false);
        if (code !== 0) reject(new Error('Whisper returned ' + code));
      });
      return { segments, detected };
    } finally {
      report = null;
    }
  }

  self.onmessage = async ({ data }) => {
    try {
      if (data.weights) await init(data.weights);
      else if (data.release) Module.free(context);
      else return postMessage(await infer(data.samples, data.language));
      postMessage({ ok: true });
    } catch {
      postMessage({ failed: true });
    }
  };
}
