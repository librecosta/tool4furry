import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, RGFormat } from 'three';
import type { Finish } from './badge-document';

export const surfaceTileMm = 20;
const tileSize = 512;
const texelMm = surfaceTileMm / tileSize;
const microstructure = {
  frosted: { pitchMm: 0.19, seed: 6149, radius: [0.60, 0.87], riseMm: [0.002, 0.007], roughnessRange: 0.12 },
  grain: { pitchMm: 0.48, seed: 48679, radius: [0.49, 0.86], riseMm: [0.010, 0.037], roughnessRange: 0.25 },
} as const;
type TexturedFinish = keyof typeof microstructure;

type FinishPreset = {
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  specularIntensity?: number;
  surface?: TexturedFinish;
  normalScale?: number;
  clearcoatNormalScale?: number;
};

export const finishPresets: Record<Finish, FinishPreset> = {
  glossy: { roughness: 0.23, clearcoat: 0.9, clearcoatRoughness: 0.08 },
  matte: { roughness: 0.86, clearcoat: 0, clearcoatRoughness: 0.8 },
  frosted: { roughness: 0.60, clearcoat: 0.23, clearcoatRoughness: 0.49,
    surface: 'frosted', normalScale: 0.76, clearcoatNormalScale: 0.58 },
  grain: { roughness: 0.55, clearcoat: 0.42, clearcoatRoughness: 0.38,
    surface: 'grain', normalScale: 0.84, clearcoatNormalScale: 0.77 },
  rubber: { roughness: 0.94, clearcoat: 0, clearcoatRoughness: 1,
    specularIntensity: 0.38, surface: 'frosted', normalScale: 0.34 },
};

// The exposed substrate has no print or embossing maps, including inside the bore.
export const edgeFinishPresets = {
  glossy: { roughness: 0.34, specularIntensity: 0.86, clearcoat: 0.35, clearcoatRoughness: 0.22 },
  matte: { roughness: 0.68, specularIntensity: 0.72, clearcoat: 0, clearcoatRoughness: 0.6 },
  frosted: { roughness: 0.55, specularIntensity: 0.76, clearcoat: 0.09, clearcoatRoughness: 0.48 },
  grain: { roughness: 0.46, specularIntensity: 0.79, clearcoat: 0.17, clearcoatRoughness: 0.35 },
  rubber: { roughness: 0.91, specularIntensity: 0.28, clearcoat: 0, clearcoatRoughness: 1 },
} satisfies Record<Finish, Required<Pick<FinishPreset, 'roughness' | 'specularIntensity' | 'clearcoat' | 'clearcoatRoughness'>>>;

function createTexture(data: Uint8Array<ArrayBuffer>, anisotropy: number, format?: typeof RGFormat) {
  const texture = new DataTexture(data, tileSize, tileSize, format);
  texture.colorSpace = NoColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = anisotropy;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const wrap = (coordinate: number) => (coordinate + tileSize) % tileSize;
const interpolate = ([from, to]: readonly [number, number], t: number) => from + (to - from) * t;

export function createSurfaceMaps(finish: TexturedFinish, anisotropy: number) {
  const settings = microstructure[finish];
  const count = Math.round(surfaceTileMm / settings.pitchMm);
  const pitch = tileSize / count;
  const heights = new Float32Array(tileSize ** 2);
  let seed: number = settings.seed;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  // Jittered centers keep the density even. The overlapping rounded caps are
  // smooth at their rims and wrap at the tile edges before normals are derived.
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      const cx = (column + 0.5 + (random() - 0.5) * 0.92) * pitch;
      const cy = (row + 0.5 + (random() - 0.5) * 0.92) * pitch;
      const radius = interpolate(settings.radius, random()) * pitch;
      const rise = interpolate(settings.riseMm, random());
      for (let y = Math.ceil(cy - radius); y <= cy + radius; y++) {
        const offset = wrap(y) * tileSize;
        const dy = (y - cy) / radius;
        for (let x = Math.ceil(cx - radius); x <= cx + radius; x++) {
          const dx = (x - cx) / radius;
          const cap = 1 - dx * dx - dy * dy;
          if (cap > 0) heights[offset + wrap(x)] += rise * cap ** 3;
        }
      }
    }
  }

  const normals = new Uint8Array(heights.length * 4);
  const roughness = new Uint8Array(heights.length * 2);
  const encode = (value: number) => Math.round((value + 1) * 127.5);
  for (let y = 0; y < tileSize; y++) {
    for (let x = 0; x < tileSize; x++) {
      const index = y * tileSize + x;
      // DataTexture row indices increase with +V. Use derivatives in mm
      // so the normal represents a physical slope, independent of resolution.
      const u = (heights[y * tileSize + wrap(x - 1)] - heights[y * tileSize + wrap(x + 1)]) / (2 * texelMm);
      const v = (heights[wrap(y - 1) * tileSize + x] - heights[wrap(y + 1) * tileSize + x]) / (2 * texelMm);
      const z = 1 / Math.sqrt(1 + u * u + v * v);
      normals[index * 4] = encode(u * z);
      normals[index * 4 + 1] = encode(v * z);
      normals[index * 4 + 2] = encode(z);
      normals[index * 4 + 3] = 255;

      // Raised tops take a gentler polish. Three multiplies roughness by G.
      const crest = Math.min(1, heights[index] / settings.riseMm[1]);
      roughness[index * 2 + 1] = Math.round(255 * (1 - settings.roughnessRange * crest));
    }
  }
  return { normal: createTexture(normals, anisotropy), roughness: createTexture(roughness, anisotropy, RGFormat) };
}
