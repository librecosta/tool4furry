import jsQR from 'jsqr';
import type { ScanRequest } from './scan';

self.onmessage = (event: MessageEvent<ScanRequest>) => {
  const { pixels: { width, height, data }, expected } = event.data;
  const result = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  self.postMessage(result?.data === expected.text && result.binaryData.length === expected.bytes.length &&
    result.binaryData.every((byte, index) => byte === expected.bytes[index]));
};
