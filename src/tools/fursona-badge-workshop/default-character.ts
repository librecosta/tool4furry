import { drawCharacter } from '../fursona-color-advisor/character-art';
import { applyPreset, createPalette } from '../fursona-color-advisor/palette';
import { loadTemplateArt } from '../fursona-color-advisor/templates';
import { toBlob } from '../image/browser-codec';
import type { ImageResources } from '../image/resources';

export async function defaultCharacterBlob(resources: ImageResources, signal: AbortSignal) {
  const art = await loadTemplateArt('tiger');
  signal.throwIfAborted();
  const { width, height } = art.view;
  // Leave space above the sample's head for the badge's hanging hole.
  const headroom = Math.round(height * 0.16);
  const canvas = resources.canvas(width, height + headroom);
  try {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D is unavailable.');
    drawCharacter(context, art, applyPreset(createPalette('tiger'), 'neon').colors, 0, headroom, 1);
    return await toBlob(canvas, 'image/png');
  } finally {
    resources.release(canvas);
  }
}
