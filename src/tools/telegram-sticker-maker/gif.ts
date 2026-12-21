export function looksLikeVideo(bytes: Uint8Array) {
  const box = String.fromCharCode(...bytes.subarray(4, 8));
  const brand = String.fromCharCode(...bytes.subarray(8, 12));
  if (box === 'ftyp' && ['avif', 'avis', 'mif1', 'miaf', 'heic', 'heix', 'hevc', 'hevx'].includes(brand)) return false;
  return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(box) ||
    (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3);
}
