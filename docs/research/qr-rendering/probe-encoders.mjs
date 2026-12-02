import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import ts from 'typescript';

const referenceRoot = process.argv[2];
if (!referenceRoot) throw new Error('Pass the local liubai-qr project path.');
const root = fileURLToPath(new URL('../../../', import.meta.url));
const referenceRequire = createRequire(join(resolve(referenceRoot), 'package.json'));
const uqrEntry = pathToFileURL(referenceRequire.resolve('uqr').replace(/index\.cjs$/, 'index.mjs'));
const { encode: uqr, QrCodeDataType: type } = await import(uqrEntry.href);
const classifierSource = readFileSync(join(referenceRoot, 'src/lib/matrix.ts'), 'utf8');
const emitted = ts.transpileModule(classifierSource + '\nexport { classifyKinds };', {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
}).outputText.replace(/['"]uqr['"]/, JSON.stringify(uqrEntry.href));
const { classifyKinds } = await import('data:text/javascript;base64,' + Buffer.from(emitted).toString('base64'));

const eccLevels = ['L', 'M', 'Q', 'H'];
const fromQrcode = (data, ecc, version, maskPattern) => {
  const qr = QRCode.create(data, { errorCorrectionLevel: ecc, version, maskPattern });
  return { version: qr.version, size: qr.modules.size, cells: qr.modules.data, mask: qr.maskPattern, reserved: qr.modules.reservedBit };
};
const fromUqr = (data, ecc, version, maskPattern) => {
  const qr = uqr(data, { ecc, minVersion: version, maxVersion: version, maskPattern, border: 0, boostEcc: false });
  return { version: qr.version, size: qr.size, cells: Uint8Array.from(qr.data.flat(), Number), mask: qr.maskPattern, types: qr.types, qr };
};
function scan({size, cells}) {
  const scale = 5;
  const padding = 4 * scale;
  const edge = (size + 8) * scale;
  const rgba = new Uint8ClampedArray(edge * edge * 4).fill(255);
  cells.forEach((dark,index) => {
    if (!dark) return;
    const x = padding + index % size * scale;
    const y = padding + Math.floor(index / size) * scale;
    for (let row = y; row < y + scale; row++) {
      for (let column = x; column < x + scale; column++) {
        const offset = (row * edge + column) * 4;
        rgba.fill(0, offset, offset + 3);
      }
    }
  });
  return jsQR(rgba, edge, edge, { inversionAttempts: 'dontInvert' });
}
function checkScan(symbol, data) {
  const decoded = scan(symbol);
  assert.ok(decoded);
  if (typeof data === 'string') assert.equal(decoded.data, data);
  assert.deepEqual(Uint8Array.from(decoded.binaryData),
    typeof data === 'string' ? new TextEncoder().encode(data) : Uint8Array.from(data));
}
function expectedKinds(version, size) {
  const kinds = Array(size * size).fill('data');
  const set = (row, col, kind) => {
    if (row >= 0 && col >= 0 && row < size && col < size) kinds[row * size + col] = kind;
  };
  for (let i=8; i<size-8; i++) { set(6,i,'timing'); set(i,6,'timing'); }
  for (const [r,c] of [[0,0],[0,size-7],[size-7,0]]) {
    for (let y=-1; y<=7; y++) for (let x=-1; x<=7; x++) {
      set(r+y,c+x, y === -1 || x === -1 || y === 7 || x === 7 ? 'separator' :
        y === 3 && x === 3 ? 'position-center' : 'position-other');
    }
  }
  if (version >= 2) {
    const count = Math.floor(version/7)+2;
    const step = version===32 ? 26 : 2*Math.ceil((size-13)/(2*(count-1)));
    const last = size-7;
    const align = [6, ...Array.from({length:count-1}, (_,i) => last-step*(count-2-i))];
    for (const r of align) for (const c of align) {
      if ((r === 6 && (c === 6 || c === last)) || (c === 6 && r === last)) continue;
      for (let y=-2; y<=2; y++) for (let x=-2; x<=2; x++) set(r+y,c+x, y || x ? 'alignment-other' : 'alignment-center');
    }
  }
  for (const i of [0,1,2,3,4,5,7,8]) { set(i,8,'format'); set(8,i,'format'); }
  for (let c=size-8; c<size; c++) set(8,c,'format');
  for (let r=size-7; r<size; r++) set(r,8,'format');
  set(size-8,8,'fixed-dark');
  if (version >= 7) for (let i=0; i<6; i++) for (let j=size-11; j<=size-9; j++) {
    set(i,j,'version'); set(j,i,'version');
  }
  return kinds;
}
const versions = [];
const classification = {};
let mismatchedCenter = 0;
for (let version=1; version<=40; version++) {
  const a = fromQrcode('A1', 'M', version, 2);
  const b = fromUqr('A1', 'M', version, 2);
  const oracle = expectedKinds(version, a.size);
  assert.equal(a.size,17+4*version);
  assert.equal(a.mask,2);
  assert.equal(b.mask,2);
  assert.deepEqual(a.cells,b.cells);
  const ref = classifyKinds(b.qr,b.size,b.version).flat();
  oracle.forEach((kind,i) => {
    assert.equal(Boolean(a.reserved[i]), kind !== 'data', 'qrcode '+version+' coordinate '+i);
    assert.equal(b.types[Math.floor(i/b.size)][i%b.size] !== type.Data, kind !== 'data');
    if ((kind === 'alignment-center') !== (ref[i] === 'alignment-center')) mismatchedCenter++;
    if (kind !== ref[i]) {
      const key = kind+' → '+ref[i];
      classification[key] = (classification[key] ?? 0) + 1;
    }
  });
  if ([1,7,20,40].includes(version)) {
    checkScan(a,'A1');
    checkScan(b,'A1');
    versions.push({version,size:a.size});
  }
}
const samples = ['1234567890123456789012345','HELLO WORLD 123', '  https://例子.test/🦊?q=e\u0301%20\r\n尾  ',
  'https://x.test/'+'1234567890'.repeat(9)+'?q=中文🦊'];
const automatic = {};
for (const ecc of eccLevels) {
  automatic[ecc] = samples.map(sample => [fromQrcode(sample,ecc),fromUqr(sample,ecc)].map((result,index) => {
    checkScan(result,sample);
    const sameEncoder = (index === 0 ? fromQrcode : fromUqr)(sample,ecc);
    assert.deepEqual(result.cells,sameEncoder.cells);
    return [result.version,result.mask];
  }));
}
const capacity = {};
for (const [i,ecc] of eccLevels.entries()) {
  const max = [2953,2331,1663,1273][i];
  const input = 'a'.repeat(max);
  assert.equal(fromQrcode(input,ecc).version,40);
  assert.equal(fromUqr(input,ecc).version,40);
  assert.throws(() => fromQrcode(input+'a',ecc));
  assert.throws(() => fromUqr(input+'a',ecc));
  capacity[ecc] = max;
}
const fixedMasks = [];
const binary = [0,1,65,127,128,254,255];
for (let mask=0; mask<8; mask++) {
  const a = fromQrcode([{data:Uint8Array.from(binary),mode:'byte'}],'M',undefined,mask);
  const b = fromUqr(binary,'M',undefined,mask);
  assert.deepEqual(a.cells,b.cells);
  assert.equal(a.mask,mask);
  assert.equal(b.mask,mask);
  checkScan(a,binary);
  checkScan(b,binary);
  fixedMasks.push(mask);
}
const result = { versions, classification, mismatchedCenter, automatic, capacity, fixedMasks, browserBundle: {} };
const require = createRequire(import.meta.url);
const viteRequire = createRequire(require.resolve('astro/package.json'));
const { build } = await import(pathToFileURL(viteRequire.resolve('vite')).href);
for (const [name,source] of Object.entries({
  qrcode:'import QRCode from "qrcode"; export const encode = (text) => QRCode.create(text, {errorCorrectionLevel:"M"});',
  uqr:'import {encode as create} from '+JSON.stringify(fileURLToPath(uqrEntry))+'; export const encode = (text) => create(text, {ecc:"M",border:0,boostEcc:false});'
})) {
  const output = await build({
    configFile:false, root, logLevel:'silent', build:{write:false,minify:true,target:'es2022',
      lib:{entry:'virtual-encoder',formats:['es']}},
    plugins:[{name:'audit-entry',resolveId(id){if(id.endsWith('virtual-encoder'))return '\0audit'},load(id){if(id==='\0audit')return source}}]
  });
  const code = output[0].output.find(file => file.type === 'chunk').code;
  result.browserBundle[name] = {bytes:Buffer.byteLength(code),gzip:gzipSync(code).length};
}
result.referenceMatrixSha256 = createHash('sha256').update(classifierSource).digest('hex');
console.log(JSON.stringify(result,null,2));
