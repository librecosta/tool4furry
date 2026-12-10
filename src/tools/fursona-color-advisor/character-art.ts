import type { Colors } from './palette';
import { isSlot, type CharacterArt } from './templates';

const vectorPaths = new WeakMap<CharacterArt, Path2D[]>();

export function drawCharacter(ctx: CanvasRenderingContext2D, art: CharacterArt, colors: Colors,
  x: number, y: number, scale: number) {
  let paths = vectorPaths.get(art);
  if (!paths) {
    paths = art.paths.map(shape => new Path2D(shape.d));
    vectorPaths.set(art, paths);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const [index, { fill, opacity }] of art.paths.entries()) {
    ctx.globalAlpha = opacity ?? 1;
    ctx.fillStyle = isSlot(fill) ? colors[fill] : fill;
    ctx.fill(paths[index], 'evenodd');
  }
  ctx.restore();
}
