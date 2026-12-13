import {
  DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshPhysicalMaterial, NoColorSpace, RepeatWrapping, RGFormat,
} from 'three';

const size = 256;
const tileMm = 5.4;
const texelMm = tileMm / size;
// Both counts are even so the over/under sequence closes at the tile boundaries.
const warpCount = 24;
const weftCount = 20;
const wrap = (index: number, count: number) => (index + count) % count;

function yarnSamples(count: number, seed: number) {
  const yarns = Array.from({ length: count }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return { radius: 0.47 + 0.03 * (seed & 255) / 255, loft: 0.9 + 0.2 * (seed >>> 24) / 255 };
  });
  return Array.from({ length: size }, (_, index) => {
    const phase = index / size * count;
    const lane = Math.round(phase);
    const { radius, loft } = yarns[wrap(lane, count)];
    // A rounded yarn crown tapers to the backing fabric between the threads.
    const crown = Math.max(0, 1 - ((phase - lane) / radius) ** 2);
    return { phase, lane, crown: loft * crown ** 2 };
  });
}

function createFabricMaps(anisotropy: number) {
  const warp = yarnSamples(warpCount, 4719);
  const weft = yarnSamples(weftCount, 2813);
  const heights = new Float32Array(size ** 2);
  const normals = new Uint8Array(heights.length * 4);
  const roughness = new Uint8Array(heights.length * 2);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const lengthwise = warp[y], crosswise = weft[x];
      // The lengthwise yarn rises over alternate crossings while the crosswise one sinks.
      const u = lengthwise.crown * (0.019 + 0.010 * Math.cos(Math.PI * (crosswise.phase + lengthwise.lane)));
      const v = crosswise.crown * (0.017 - 0.010 * Math.cos(Math.PI * (lengthwise.phase + crosswise.lane)));
      const blend = Math.max(0, 1 - Math.abs(u - v) / 0.004);
      const index = y * size + x;
      heights[index] = Math.max(u, v) + 0.001 * blend ** 2;
      roughness[index * 2 + 1] = Math.round(255 * (0.99 - 0.16 * Math.min(1, heights[index] / 0.031)));
    }
  }
  const encode = (value: number) => Math.round((value + 1) * 127.5);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (heights[y * size + wrap(x - 1, size)] - heights[y * size + wrap(x + 1, size)]) / (2 * texelMm);
      const v = (heights[wrap(y - 1, size) * size + x] - heights[wrap(y + 1, size) * size + x]) / (2 * texelMm);
      const z = 1 / Math.hypot(u, v, 1);
      const offset = (y * size + x) * 4;
      normals[offset] = encode(u * z);
      normals[offset + 1] = encode(v * z);
      normals[offset + 2] = encode(z);
      normals[offset + 3] = 255;
    }
  }

  function texture(data: Uint8Array<ArrayBuffer>, format?: typeof RGFormat) {
    const map = new DataTexture(data, size, size, format);
    map.colorSpace = NoColorSpace;
    map.channel = 2;
    map.repeat.setScalar(1 / tileMm);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.magFilter = LinearFilter;
    map.minFilter = LinearMipmapLinearFilter;
    map.anisotropy = anisotropy;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    return map;
  }
  return { normal: texture(normals), roughness: texture(roughness, RGFormat) };
}

export function createFabricMaterials(anisotropy: number) {
  const maps = createFabricMaps(anisotropy);
  const outer = new MeshPhysicalMaterial({
    roughness: 0.68,
    normalMap: maps.normal,
    roughnessMap: maps.roughness,
    sheen: 0.53,
    sheenColor: '#a9a9a9',
    sheenRoughness: 0.62,
    anisotropy: 0.36,
  });
  outer.normalScale.setScalar(0.85);
  return { outer, inner: outer.clone(), maps };
}
