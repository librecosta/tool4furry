import jsQR from 'jsqr';
import type { Payload } from '../matrix/creative-matrix';

self.onmessage = (event: MessageEvent<{ pixels: ImageData; expected: Payload }>) => {
  const { pixels: { width, height, data }, expected } = event.data;
  try {
    const result = jsQR(data, width, height, { inversionAttempts: 'dontInvert' });
    self.postMessage(result?.data === expected.text && result.binaryData.length === expected.bytes.length &&
      result.binaryData.every((byte, index) => byte === expected.bytes[index]));
  } catch {
    self.postMessage(false);
  }
};
