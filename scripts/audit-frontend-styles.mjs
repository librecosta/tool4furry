import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

// Locate literal style imports and repeated declarations for review. Dynamic
// class use and the final cascade still need a source or browser check.
const root = resolve(process.argv[2] ?? '.');
const outputFile = process.argv[3];
const slash = path => path.replaceAll('\\', '/');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const tracked = git('ls-files', '-z').split('\0').filter(Boolean);
const styles = tracked.filter(file => /\.(?:scss|css)$/.test(file));
const styleSet = new Set(styles);
const code = tracked.filter(file => /^(?:src|tests)\//.test(file) && /\.(?:scss|css|astro|[cm]?[jt]sx?)$/.test(file));
const text = file => readFileSync(resolve(root, file), 'utf8');
const line = (source, index) => source.slice(0, index).split('\n').length;
const counts = values => {
  const frequency = new Map();
  for (const value of values) frequency.set(value, (frequency.get(value) ?? 0) + 1);
  return Object.fromEntries([...frequency].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
};
const exactStyleRefs = new Map(styles.map(file => [file, []]));
for (const source of code) {
  const data = text(source);
  const patterns=[...data.matchAll(/(?:\b(?:from|import|composes)|@(?:use|forward|import))\s*(?:\(\s*)?(['"])(\.[^'"\r\n]+)\1/g)];
  for (const m of patterns) {
    const spec=m[2].split('?')[0];
    const base=slash(relative(root,resolve(root,dirname(source),spec)));
    const options=[base,base+'.scss',slash(relative(root,resolve(root,dirname(source),dirname(spec),'_'+spec.split('/').at(-1)+'.scss')))];
    const target=options.find(candidate=>styleSet.has(candidate));
    if (!target) continue;
    const prefix=data.slice(Math.max(0,m.index-256),m.index);
    const alias=m[0].startsWith('from') ? prefix.match(/\bimport\s+([a-zA-Z_$][\w$]*)\s*$/)?.[1] : undefined;
    const esc=alias?.replaceAll('$','\\$');
    const properties=esc ? [...data.matchAll(new RegExp('\\b'+esc+'(?:\\.([\\w$]+)|\\[[\'"]([^\'"]+)[\'"]\\])','g'))].map(v=>v[1]??v[2]) : [];
    const indexed=esc ? new RegExp('\\b'+esc+'\\[\\s*[^\\s\'"]','g').test(data) : false;
    exactStyleRefs.get(target).push({source,line:line(data,m.index),alias,properties:[...new Set(properties)].sort(),indexed,raw:spec});
  }
}
const comments = source => source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm,m=>m.replace(/[^\r\n]/g,' '));
const styleStats=styles.map(file=>{
  const scss=comments(text(file));
  const refs = exactStyleRefs.get(file);
  const declarations = [];
  for(const m of scss.matchAll(/(?:^|[;{}])\s*([\w-]+)\s*:\s*([^;{}\r\n]+)(?=;)/gm)) declarations.push({key:m[1],value:m[2].trim(),line:line(scss,m.index+m[0].indexOf(m[1]))});
  const rootClasses=[...new Set([...scss.matchAll(/^[\t ]*\.([-\w]+)(?=[\s,.:[>{#])/gm)].map(m=>m[1]))].sort();
  const classUses=[...new Set(refs.flatMap(i=>i.properties))].sort();
  return {
    file, bytes:statSync(resolve(root,file)).size, lines:scss.split('\n').length,
    layer:[...new Set([...scss.matchAll(/@layer\s+([-\w]+)/g)].map(m=>m[1]))],
    refs, tokenUsage:counts([...scss.matchAll(/var\(\s*(--t4f-[\w-]+)/g)].map(m=>m[1])),
    definitions:[...scss.matchAll(/(^|[;{}])\s*(--[\w-]+)\s*:/gm)].map(m=>({name:m[2],line:line(scss,m.index+m[0].indexOf(m[2]))})),
    important:scss.match(/!important\b/g)?.length??0, global:scss.match(/:global(?=[(\s])/g)?.length??0,
    media:[...scss.matchAll(/@media\s*([^{]+)\{/g)].map(m=>({value:m[1].trim().replace(/\s+/g,' '),line:line(scss,m.index)})),
    classes:rootClasses, classUses, candidateUnused:rootClasses.filter(c=>!classUses.includes(c)),
    declarations,
  };
});
const ids = new Set(styleStats.flatMap(f=>f.definitions.filter(def=>def.name.startsWith('--t4f-')).map(d=>d.name)));
const tokenUsage=counts(styleStats.flatMap(f=>Object.entries(f.tokenUsage).flatMap(([k,v])=>Array(v).fill(k))));
const result={
  baseline: git('rev-parse', 'HEAD').trim(),
  count: styles.length,
  areas: counts(styles.map(file => file.split('/').slice(0, file.startsWith('src/components/') ? 3 : 2).join('/'))),
  files:styleStats.map(({declarations,...summary})=>({...summary,totalDeclarations:declarations.length})),
  usages:tokenUsage,
  tokenDefinitionsWithoutCssVarReference:[...ids].filter(id=>!(id in tokenUsage)).sort(),
  knownPrivateClassesNoDirectRef:styleStats.filter(s=>s.file.includes('.module.')&&!s.refs.length).map(s=>s.file),
  exactMedia:counts(styleStats.flatMap(f=>f.media.map(m=>m.value))),
  literalCommon:counts(styleStats.flatMap(f=>f.declarations.filter(d=>/^(?:border-radius|(?:min-|max-)?height|font-size|font-weight|gap|transition-duration|z-index)$/.test(d.key) && /^[-.\d]+\w*$/.test(d.value)).map(d=>d.key+': '+d.value))),
  hexColors:counts(styleStats.flatMap(f=>f.declarations.filter(d=>/^#[a-f\d]+$/i.test(d.value)).map(d=>d.value.toLowerCase()))),
};
if (outputFile) writeFileSync(outputFile, JSON.stringify(result, null, 2) + '\n');
const { files, usages, exactMedia, literalCommon, hexColors, ...summary } = result;
const top = (entries, limit) => Object.fromEntries(Object.entries(entries).slice(0, limit));
console.log(JSON.stringify({
  ...summary,
  topTokens: top(usages, 15),
  topMedia: top(exactMedia, 12),
  topLiteralCommon: top(literalCommon, 30),
  topHex: top(hexColors, 12),
}, null, 2));
