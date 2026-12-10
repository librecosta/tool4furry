import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping } from 'three';
import type { Finish } from './badge-document';

export type TexturedFinish = 'frosted' | 'grain';
export const bumpTileMm = 64;

export const finishPresets: Record<Finish, {
  roughness: number; clearcoat: number; clearcoatRoughness: number; bumpScale: number; bump?: TexturedFinish;
  specularIntensity?: number;
}> = {
  glossy: { roughness: 0.23, clearcoat: 0.9, clearcoatRoughness: 0.08, bumpScale: 0 },
  matte: { roughness: 0.86, clearcoat: 0, clearcoatRoughness: 0.8, bumpScale: 0 },
  frosted: { roughness: 0.56, clearcoat: 0.16, clearcoatRoughness: 0.43, bumpScale: 0.21, bump: 'frosted' },
  grain: { roughness: 0.73, clearcoat: 0, clearcoatRoughness: 0.8, bumpScale: 0.83, bump: 'grain' },
  rubber: { roughness: 0.94, clearcoat: 0, clearcoatRoughness: 1, specularIntensity: 0.38, bumpScale: 0.11, bump: 'frosted' },
};

export function badgeBumpMap(finish: TexturedFinish) {
  const size = 128;
  const cells = finish === 'frosted' ? 61 : 25;
  const lattice = new Uint8Array(cells * cells);
  let seed = 6149;
  for (let i = 0; i < lattice.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    lattice[i] = seed >>> 24;
  }
  const height = (x: number, y: number) => lattice[(y % cells) * cells + x % cells];
  const blend = (from: number, to: number, t: number) => from + (to - from) * t * t * (3 - 2 * t);
  const data = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y * cells / size;
    const row = Math.floor(v);
    for (let x = 0; x < size; x++) {
      const u = x * cells / size;
      const column = Math.floor(u);
      const top = blend(height(column, row), height(column + 1, row), u - column);
      const bottom = blend(height(column, row + 1), height(column + 1, row + 1), u - column);
      data[y * size + x] = Math.round(blend(top, bottom, v - row));
    }
  }
  const texture = new DataTexture(data, size, size, RedFormat);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
