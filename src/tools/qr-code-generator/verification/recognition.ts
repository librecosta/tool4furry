import { LocalError } from '../../general/bounds';
import { ImageResources } from '../../image/resources';
import { QrMatrixError } from '../matrix/classification';
import { qrInputLimit, readPayload, type Payload } from '../matrix/creative-matrix';
import { decodeQrImage, qrImageError } from '../qr-image';
import { QrScannerError, readPixels } from './scan';

const scanEdge = 1600;

async function readImage(file: File, signal: AbortSignal) {
  const resources = new ImageResources();
  const bitmap = await decodeQrImage(file, resources, signal);
  let canvas: HTMLCanvasElement | undefined;
  try {
    signal.throwIfAborted();
    const scale = Math.min(1, scanEdge / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    canvas = resources.canvas(width, height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('canvas');
    // Transparent QR images need an opaque background before jsQR reads RGB.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    return context.getImageData(0, 0, width, height);
  } finally {
    resources.close(bitmap);
    if (canvas) resources.release(canvas);
  }
}

function requireText(detected: Payload) {
  let payload: Payload;
  try {
    payload = readPayload(detected.text);
  } catch (error) {
    if (error instanceof QrMatrixError && error.code === 'inputLimit') {
      throw new LocalError(`识别内容超过 ${qrInputLimit.toLocaleString('zh-CN')} 个 UTF-16 单元。`,
        `The detected content exceeds ${qrInputLimit.toLocaleString('en')} UTF-16 code units.`);
    }
    throw new LocalError('二维码没有可导入的有效文本。', 'The QR code has no valid text to import.');
  }
  if (payload.bytes.length !== detected.bytes.length || !payload.bytes.every((byte, index) => byte === detected.bytes[index])) {
    throw new LocalError('二维码内容无法无损导入为 UTF-8 文本。', 'The QR payload could not be imported losslessly as UTF-8 text.');
  }
  return payload.text;
}

export async function recognizeQrImage(file: File, signal: AbortSignal): Promise<string> {
  signal.throwIfAborted();
  let pixels: ImageData;
  try {
    pixels = await readImage(file, signal);
  } catch (error) {
    signal.throwIfAborted();
    throw qrImageError(error);
  }
  let detected: Payload | null;
  try {
    detected = await readPixels(pixels, signal);
  } catch (error) {
    signal.throwIfAborted();
    if (error instanceof QrScannerError && error.code === 'timeout') {
      throw new LocalError('识别超时。请尝试裁出二维码后重试。', 'The scan timed out. Crop the image around the QR code and try again.');
    }
    throw new LocalError('无法运行图片识别。请重试。', 'The image scanner could not run. Try again.');
  }
  if (!detected) {
    throw new LocalError('未识别到二维码。请使用清晰且留有边缘的图片。', 'No QR code was detected. Try a clear image with space around the code.');
  }
  return requireText(detected);
}
