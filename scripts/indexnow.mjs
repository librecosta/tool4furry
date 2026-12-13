import { existsSync, readFileSync } from 'node:fs';
import { parseArgs, parseEnv } from 'node:util';

const batchSize = 10_000;
const errors = {
  400: 'Invalid request format.',
  403: 'Key validation failed.',
  422: 'URLs do not belong to the host or the key format is invalid.',
  429: 'Too many requests. Try again later.',
};

function readUrls(file, host) {
  const urls = new Set();
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const value = line.trim();
    if (!value) continue;
    const url = URL.parse(value);
    if (!url || url.protocol !== 'https:' || url.host !== host || url.username || url.password)
      throw new Error(`Expected only HTTPS URLs on ${host}.`);
    url.hash = '';
    urls.add(url.href);
  }
  if (!urls.size) throw new Error('The URL list is empty.');
  return [...urls];
}

function readKey(region) {
  const name = `INDEXNOW_${region.toUpperCase()}_KEY`;
  const envFile = new URL('../.local/indexnow.env', import.meta.url);
  const key = process.env[name] ?? (existsSync(envFile) && parseEnv(readFileSync(envFile, 'utf8'))[name]);
  if (!/^[a-f0-9]{32}$/i.test(key)) throw new Error(`Set ${name} to a 32-character hexadecimal key.`);
  return key;
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { 'dry-run': { type: 'boolean' } },
  });
  const [region, file] = positionals;
  if (positionals.length !== 2 || !['global', 'cn'].includes(region))
    throw new Error('Usage: pnpm indexnow <global|cn> <url-file> [--dry-run]');

  const host = region === 'global' ? 'tool4furry.com' : 'tool4furry.cn';
  const urls = readUrls(file, host);
  console.log(`${region}: ${urls.length} URLs`);
  if (values['dry-run']) return;

  const key = readKey(region);
  const keyLocation = `https://${host}/${key}.txt`;
  const proof = await fetch(keyLocation, { redirect: 'manual' });
  if (proof.status !== 200 || (await proof.text()).trim() !== key)
    throw new Error(`Could not verify the deployed key on ${host} (HTTP ${proof.status}).`);

  for (let i = 0; i < urls.length; i += batchSize) {
    const urlList = urls.slice(i, i + batchSize);
    const { status } = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList }),
    });
    const result = `IndexNow HTTP ${status} (URLs ${i + 1}–${i + urlList.length})`;
    if (status === 200) console.log(`${result}: Submitted.`);
    else if (status === 202) console.log(`${result}: Accepted, key validation pending.`);
    else throw new Error(`${result}: ${errors[status] ?? 'Unexpected response.'}`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
