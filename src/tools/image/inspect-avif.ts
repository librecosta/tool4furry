import { Reader, exifOrientation } from './inspect-image';
import { checkDimensions, ImageFailure, type ImageInfo } from './types';
import type { ImageLimits } from './limits';
import { avifSequence } from './avif-sequence';

const ensure = (ok: unknown): void => { if (!ok) throw new ImageFailure('avifVariant'); };
const text = (a: Uint8Array) => String.fromCharCode(...a);
const v = (a: Uint8Array) => new DataView(a.buffer, a.byteOffset, a.byteLength);
const n16 = (a: Uint8Array, p = 0) => { ensure(p + 2 <= a.length); return v(a).getUint16(p); };
const n32 = (a: Uint8Array, p = 0) => { ensure(p + 4 <= a.length); return v(a).getUint32(p); };
type Box = { type: string; data: number; end: number };
type Item = { type: string; name: string; start: number; end: number; props: Box[] };

// Input checks cover the declared image items and their resource bounds. Only
// the pinned encoder must prove exact box coverage, metadata and AV1 syntax.
export async function inspectBmff(blob: Blob, limits: ImageLimits, output = false, canvasColors?: number[]): Promise<ImageInfo> {
  const r = new Reader(blob);
  let count = 0;
  async function boxes(start: number, end: number) {
    const list: Box[] = [];
    for (let p = start; p < end;) {
      ensure(++count <= 256 && end - p >= 8);
      const h = await r.read(p, 8);
      let size = n32(h), header = 8;
      if (size === 0 && !output) size = end - p;
      if (size === 1) {
        ensure(end - p >= 16);
        const big = v(await r.read(p + 8, 8)).getBigUint64(0);
        ensure(big <= BigInt(Number.MAX_SAFE_INTEGER)); size = Number(big); header = 16;
      }
      ensure(size >= header && p + size <= end);
      list.push({ type: text(h.subarray(4)), data: p + header, end: p + size }); p += size;
    }
    return list;
  }
  async function data(b: Box, max = 65536) {
    ensure(b.end - b.data <= max); return r.read(b.data, b.end - b.data);
  }
  function one(list: Box[], type: string) {
    const match = list.filter(b => b.type === type); ensure(match.length === 1); return match[0];
  }
  function exact(list: Box[], allowed: string[]) {
    ensure(list.every(b => allowed.includes(b.type)) && new Set(list.map(b => b.type)).size === list.length);
  }
  const full = async (b: Box) => { const a = await data(b); ensure(n32(a) === 0); return a; };
  const top = await boxes(0, blob.size);
  if (output) exact(top, ['ftyp', 'meta', 'mdat']);
  ensure(top[0].type === 'ftyp');
  const ftyp = await data(one(top, 'ftyp'), output ? 128 : 1024);
  ensure(ftyp.length >= 8 && ftyp.length % 4 === 0);
  const brands = [text(ftyp.subarray(0, 4))];
  for (let p = 8; p < ftyp.length; p += 4) brands.push(text(ftyp.subarray(p, p + 4)));
  if (output) ensure(ftyp.length >= 12 && n32(ftyp, 4) === 0 &&
    brands.every(b => ['avif', 'mif1', 'miaf', 'MA1B', 'MA1A'].includes(b)));
  const avif = brands.includes('avif') || brands.includes('avis');
  if (!avif && (output || !brands.some(b => ['heic', 'heix', 'mif1', 'heim', 'heis'].includes(b))))
    throw new ImageFailure('unsupported');
  if (brands.includes('avis') || top.some(b => ['moov', 'moof'].includes(b.type)))
    throw new ImageFailure('animated');
  if (!output) ensure(!top.some(b => b.type === 'uuid'));
  const meta = one(top, 'meta'), mdat = one(top, 'mdat');
  ensure(meta.end - meta.data <= 1024 ** 2 && n32(await r.read(meta.data, 4)) === 0);
  const children = await boxes(meta.data + 4, meta.end);
  if (output) exact(children, ['hdlr', 'pitm', 'iloc', 'iinf', 'iref', 'iprp']);
  const hdlr = await full(one(children, 'hdlr'));
  if (!output) ensure(hdlr.length >= 24 && text(hdlr.subarray(8, 12)) === 'pict');
  else ensure(hdlr.length >= 25 && hdlr.length <= 96 && n32(hdlr, 4) === 0 && text(hdlr.subarray(8, 12)) === 'pict');
  if (output) ensure(hdlr.subarray(12, 24).every(b => b === 0) && hdlr.at(-1) === 0);
  if (output) ensure(text(hdlr.subarray(24)) === 'libavif\0'); // fixed encoder, no free-form handler metadata
  const pitm = await full(one(children, 'pitm')); ensure(pitm.length === 6);
  const primary = n16(pitm, 4);
  const iprp = one(children, 'iprp'), ips = await boxes(iprp.data, iprp.end);
  if (output) exact(ips, ['ipco', 'ipma']);
  const ipco = one(ips, 'ipco'), props = await boxes(ipco.data, ipco.end);
  const ipma = await data(one(ips, 'ipma'));
  ensure(ipma.length >= 8 && n32(ipma) <= (output ? 0 : 1));
  const wide = ipma[3] === 1;
  const associations = new Map<number, Box[]>();
  const used = new Set<number>();
  for (let p = 8; p < ipma.length;) {
    ensure(p + 3 <= ipma.length);
    const id = n16(ipma, p), n = ipma[p + 2]; p += 3;
    ensure(!associations.has(id) && n > 0 && p + n * (wide ? 2 : 1) <= ipma.length);
    const linked: Box[] = [];
    for (let i = 0; i < n; i++) {
      const value = wide ? n16(ipma, p) : ipma[p];
      p += wide ? 2 : 1;
      const index = value & (wide ? 0x7fff : 0x7f);
      ensure(index > 0 && index <= props.length && !linked.includes(props[index - 1]));
      const prop = props[index - 1];
      if (value !== index && avif) ensure(['ispe', 'pixi', 'av1C', 'colr', 'auxC', 'irot', 'imir'].includes(prop.type));
      linked.push(prop); used.add(index);
    }
    associations.set(id, linked);
  }
  ensure(associations.size === n32(ipma, 4));
  if (output) ensure(used.size === props.length);
  if (!avif) {
    const linked = associations.get(primary);
    if (!linked || !props.some(b => b.type === 'hvcC')) throw new ImageFailure('unsupported');
    if (linked.some(b => b.type === 'imir')) throw new ImageFailure('orientation');
    const size = await full(one(linked, 'ispe'));
    ensure(size.length === 12);
    const width = n32(size, 4), height = n32(size, 8);
    checkDimensions(width, height, limits);
    return { format: 'heif', width, height, orientation: await rotation(linked) };
  }
  async function rotation(list: Box[]) {
    const rotate = list.find(b => b.type === 'irot');
    if (!rotate) return 1;
    const a = await data(rotate, 1);
    ensure(a.length === 1 && a[0] <= 3);
    return [1, 8, 3, 6][a[0]];
  }
  const iinf = one(children, 'iinf'), ih = await r.read(iinf.data, 6);
  ensure(n32(ih) === 0 && n16(ih, 4) >= 1 && n16(ih, 4) <= 4);
  const entries = await boxes(iinf.data + 6, iinf.end);
  ensure(entries.length === n16(ih, 4));
  const items = new Map<number, Item>();
  for (const entry of entries) {
    ensure(entry.type === 'infe'); const a = await data(entry, 256);
    ensure(a.length >= 13 && n32(a) === 0x02000000 && n16(a, 6) === 0);
    const id = n16(a, 4), type = text(a.subarray(8, 12)), end = a.indexOf(0, 12);
    ensure(id > 0 && !items.has(id) && end >= 12);
    ensure(type === 'av01' || !output && ['Exif', 'mime'].includes(type));
    if (type === 'mime') ensure(text(a.subarray(end + 1)) === 'application/rdf+xml\0');
    else ensure(end === a.length - 1);
    const name = text(a.subarray(12, end));
    if (output) ensure(['Color', 'Alpha'].includes(name));
    items.set(id, { type, name, start: 0, end: 0, props: [] });
  }
  ensure(items.get(primary)?.type === 'av01');
  const iloc = await full(one(children, 'iloc'));
  ensure(iloc.length >= 8 && n16(iloc, 6) === items.size);
  const offsetBytes = iloc[4] >> 4, lengthBytes = iloc[4] & 15, baseBytes = iloc[5] >> 4;
  if (output) ensure(iloc[4] === 0x44 && iloc[5] === 0);
  ensure((iloc[5] & 15) === 0 && [offsetBytes, lengthBytes, baseBytes].every(n => [0, 4, 8].includes(n)));
  const stride = 6 + baseBytes + offsetBytes + lengthBytes;
  ensure(iloc.length === 8 + items.size * stride);
  const field = (at: number, size: number) =>
    size === 0 ? 0 : size === 4 ? n32(iloc, at) : Number(v(iloc).getBigUint64(at));
  const located = new Set<number>();
  for (let p = 8; p < iloc.length; p += stride) {
    const id = n16(iloc, p), item = items.get(id);
    ensure(item && !located.has(id) && n16(iloc, p + 2) === 0 && n16(iloc, p + 4 + baseBytes) === 1);
    const at = p + 6 + baseBytes;
    const start = field(p + 4, baseBytes) + field(at, offsetBytes), length = field(at + offsetBytes, lengthBytes);
    ensure(length > 0 && start >= mdat.data && start + length <= mdat.end);
    item!.start = start; item!.end = start + length; located.add(id);
  }
  let cursor = mdat.data;
  for (const item of [...items.values()].sort((a, b) => a.start - b.start)) {
    ensure(output ? item.start === cursor : item.start >= cursor); cursor = item.end;
    if (item.type === 'Exif') {
      ensure(item.end - item.start <= 65536);
      const a = await r.read(item.start, item.end - item.start), skip = n32(a);
      ensure(skip <= a.length - 12);
      if (exifOrientation(a.subarray(4 + skip)) !== 1) throw new ImageFailure('orientation');
    } else if (item.type === 'mime') ensure(item.end - item.start <= 65536);
  }
  if (output) ensure(cursor === mdat.end);
  const refs: { type: string; from: number; to: number }[] = [];
  const iref = children.find(b => b.type === 'iref');
  if (iref) {
    ensure(n32(await r.read(iref.data, 4)) === 0);
    for (const ref of await boxes(iref.data + 4, iref.end)) {
      const a = await data(ref, 6);
      ensure(a.length === 6 && n16(a, 2) === 1 && n16(a, 4) === primary && items.has(n16(a)));
      const from = n16(a); ensure(from !== primary && !refs.some(r => r.from === from));
      ensure(items.get(from)!.type === 'av01' ? ref.type === 'auxl' : ref.type === 'cdsc');
      refs.push({ type: ref.type, from, to: primary });
    }
  }
  ensure(refs.length === items.size - 1 && refs.filter(r => r.type === 'auxl').length <= 1);
  ensure(associations.size === [...items.values()].filter(i => i.type === 'av01').length);
  const known = ['ispe', 'pixi', 'av1C', 'colr', 'auxC', 'irot'];
  if (output) ensure(props.length <= 24 && props.every(b => known.includes(b.type)));
  for (const [id, linked] of associations) {
    const item = items.get(id);
    ensure(item?.type === 'av01');
    ensure(!linked.some(b => ['clap','imir','pasp','a1lx','lsel','a1op','clli','mdcv'].includes(b.type)));
    item!.props = linked.filter(b => known.includes(b.type));
  }
  let width = 0, height = 0, orientation = 1;
  for (const [id, item] of items) {
    if (item.type !== 'av01') { ensure(item.props.length === 0); continue; }
    exact(item.props, ['ispe', 'pixi', 'av1C', 'colr', 'auxC', 'irot']);
    const alpha = id !== primary;
    const ispe = await full(one(item.props, 'ispe')); ensure(ispe.length === 12);
    const w = n32(ispe, 4), h = n32(ispe, 8); checkDimensions(w, h, limits);
    if (!alpha) { width = w; height = h; }
    if (output || item.props.some(b => b.type === 'pixi')) {
      const pixi = await full(one(item.props, 'pixi'));
      ensure(pixi.length === (alpha ? 6 : 8) && pixi[4] === (alpha ? 1 : 3) && pixi.subarray(5).every(b => b === 8));
    }
    const config = await data(one(item.props, 'av1C'), output ? 4 : 65536);
    ensure(config.length >= 4 && config[0] === 0x81 && config[3] === 0 && !(config[2] & 0xe0));
    let colors: number[] | undefined;
    if (alpha) {
      const aux = await full(one(item.props, 'auxC'));
      ensure(text(aux.subarray(4)) === 'urn:mpeg:mpegB:cicp:systems:auxiliary:alpha\0' && !item.props.some(p => ['colr', 'irot'].includes(p.type)));
      const main = items.get(primary)!, size = await full(one(main.props, 'ispe'));
      ensure(w === n32(size, 4) && h === n32(size, 8));
    } else {
      ensure(!item.props.some(p => p.type === 'auxC'));
      if (!output) {
        const color = item.props.find(b => b.type === 'colr');
        if (color) {
          const c = await data(color, 11);
          ensure(c.length === 11 && text(c.subarray(0, 4)) === 'nclx' &&
            [1, 2].includes(n16(c, 4)) && [1, 2, 13].includes(n16(c, 6)) && [0, 1, 2, 6].includes(n16(c, 8)));
        }
      } else {
        const colr = await data(one(item.props, 'colr'), 11);
        ensure(colr.length === 11 && text(colr.subarray(0, 4)) === 'nclx');
        colors = [n16(colr, 4), n16(colr, 6), n16(colr, 8)];
        if (canvasColors && n16(colr, 4) === 2 && n16(colr, 6) === 2 && n16(colr, 8) === 6 && colr[10] === 128)
          canvasColors.push(one(item.props, 'colr').data + 4);
        else ensure(n16(colr, 4) === 1 && [1, 13].includes(n16(colr, 6)) && [0, 1, 6].includes(n16(colr, 8)) && colr[10] === 128);
      }
      orientation = await rotation(item.props);
      if (output) ensure(orientation === 1);
    }
    if (!output) continue;
    let q = item.start, sequences = 0, frames = 0;
    while (q < item.end) {
      ensure(++count <= 256); const header = await r.byte(q++), type = (header >> 3) & 15;
      ensure(!(header & 0x85) && !!(header & 2)); // no forbidden/reserved/extension bits
      let size = 0, done = false;
      for (let n = 0; n < 5; n++) { const byte = await r.byte(q++); size += (byte & 127) * 2 ** (7 * n); if (!(byte & 128)) { done = true; break; } }
      ensure(done && q + size <= item.end);
      if (type === 1) {
        ensure(++sequences === 1 && frames === 0 && size > 0 && size <= 64);
        const seq = avifSequence(await r.read(q, size));
        ensure(seq.width === w && seq.height === h && seq.mono === Number(alpha));
        ensure(config[1] === seq.profile * 32 + seq.level && config[2] === seq.mono * 16 + seq.sx * 8 + seq.sy * 4 + seq.position);
        if (colors) ensure(seq.range === 1 && [seq.primaries, seq.transfer, seq.matrix].every((value, i) => value === 2 || value === colors![i]));
      } else if (type === 6) ensure(sequences === 1 && ++frames === 1 && size > 0);
      else ensure(type === 2 && size === 0 && frames === 0); // temporal delimiter only
      q += size;
    }
    ensure(sequences === 1 && frames === 1);
  }
  return { format: 'avif', width, height, orientation };
}

/** Only for the pinned encoder fed explicit Canvas sRGB RGBA. libavif's wrapper
 * leaves primaries/transfer unspecified; declare the known source interpretation
 * without changing AV1 pixels or claiming to convert arbitrary input profiles. */
export async function qualifyCanvasAvif(blob: Blob, limits: ImageLimits) {
  const offsets: number[] = [];
  await inspectBmff(blob, limits, true, offsets);
  ensure(offsets.length === 1);
  const at = offsets[0];
  return new Blob([blob.slice(0, at), new Uint8Array([0, 1, 0, 13]), blob.slice(at + 4)], { type: 'image/avif' });
}
