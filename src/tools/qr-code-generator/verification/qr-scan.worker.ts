import jsQR from 'jsqr';
import type { ScanRequest } from './scan';

self.onmessage = (event: MessageEvent<ScanRequest>) => {
  const { pixels: { width, height, data }, expected } = event.data;
  const result = jsQR(data, width, height, { inversionAttempts: expected ? 'dontInvert' : 'attemptBoth' });
  if (expected) {
    self.postMessage(result?.data === expected.text && result.binaryData.length === expected.bytes.length &&
      result.binaryData.every((byte, index) => byte === expected.bytes[index]));
    return;
  }
  self.postMessage(result ? { text: result.data, bytes: Uint8Array.from(result.binaryData) } : null);
};
