import jsQR from 'jsqr';
import type { ScanRequest } from './scan';

self.onmessage = (event: MessageEvent<ScanRequest>) => {
  const { pixels: { width, height, data }, expected } = event.data;
  const result = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  if (!expected) {
    const bytes = result ? Uint8Array.from(result.binaryData) : null;
    if (bytes) self.postMessage(bytes, { transfer: [bytes.buffer] });
    else self.postMessage(null);
    return;
  }
  self.postMessage(result?.data === expected.text && result.binaryData.length === expected.bytes.length &&
    result.binaryData.every((byte, index) => byte === expected.bytes[index]));
};
