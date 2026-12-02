/** Coordinate mixer shared with the Liubai QR geometry and image sampling. */
export function sampleCoordinate(seed: number, row: number, col: number, salt = 0) {
  let bits = seed ^ Math.imul(row + 1, 0x9e3779b1) ^ Math.imul(col + 1, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35);
  bits = Math.imul(bits ^ (bits >>> 15), 0x2c1b3c6d);
  bits ^= bits >>> 12;
  bits = Math.imul(bits, 0x297a2d39);
  bits ^= bits >>> 15;
  return (bits >>> 0) / 0xffffffff;
}
