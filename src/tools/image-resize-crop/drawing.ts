import { placement } from '../image/placement';
import { fullCrop, type CropRect, type Size } from './geometry';
import type { Output } from './render';

export function drawOutput(context: CanvasRenderingContext2D, image: ImageBitmap | HTMLImageElement,
  source: Size, crop: CropRect, output: Output, preview?: Size, target: Size = output) {
  const plan = output.placement && placement(crop, output, output.placement);
  const s = plan?.source ?? crop, d = plan?.destination ?? fullCrop(output);
  const x = preview ? preview.width / source.width : 1, y = preview ? preview.height / source.height : 1;
  const dx = target.width / output.width, dy = target.height / output.height;
  if (output.format === 'jpeg' || (output.placement && output.solid)) {
    context.fillStyle = output.background;
    context.fillRect(0, 0, target.width, target.height);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, s.x * x, s.y * y, s.width * x, s.height * y, d.x * dx, d.y * dy, d.width * dx, d.height * dy);
}
