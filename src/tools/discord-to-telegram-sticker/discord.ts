import { extension, ImageFailure, mime } from '../image/types';
import { inspectStickerInput } from '../telegram-sticker-maker/intake';

export type DiscordResource = {
  type: 'emoji' | 'sticker';
  id: string;
  name?: string;
  animated?: boolean;
  rendition?: 'gif' | 'json';
};

export type ImportIssue = 'network' | 'invalid' | 'animationLost' | 'lottie' | 'tooLarge';
export class DiscordImportError extends Error {
  constructor(readonly issue: ImportIssue) { super(issue); }
}

export const resourceKey = ({ type, id }: DiscordResource) => type + ':' + id;

export function mergeResource(previous: DiscordResource, next: DiscordResource): DiscordResource {
  return { ...previous, name: previous.name ?? next.name, animated: previous.animated || next.animated,
    rendition: previous.rendition ?? next.rendition };
}

function parseResource(token: string): DiscordResource | undefined {
  if (/^\d{1,20}$/.test(token)) return { type: 'emoji', id: token };
  const code = /^<(a?):([a-z0-9_]+):(\d{1,20})>$/i.exec(token);
  if (code) return { type: 'emoji', id: code[3], name: code[2], animated: !!code[1] };
  let url: URL;
  try { url = new URL(token.replace(/^<(https:\/\/[^<>]+)>$/i, '$1')); }
  catch { return; }
  if (url.protocol !== 'https:' || url.port || url.username || url.password ||
    !['cdn.discordapp.com', 'media.discordapp.net'].includes(url.hostname)) return;
  const path = /^\/(emojis|stickers)\/(\d{1,20})(?:\.(png|apng|webp|gif|jpe?g|avif|json))?$/i.exec(url.pathname);
  if (!path) return;
  const type = path[1].toLowerCase() === 'emojis' ? 'emoji' : 'sticker';
  const suffix = path[3]?.toLowerCase();
  return { type, id: path[2], rendition: type === 'sticker' && (suffix === 'gif' || suffix === 'json') ? suffix : undefined };
}

export function parseDiscordInput(text: string) {
  const resources = new Map<string, DiscordResource>();
  let invalid = 0;
  for (const token of text.split(/[\s,;，；、]+|(?<=>)(?=<)/).filter(Boolean)) {
    const resource = parseResource(token);
    if (!resource) { invalid++; continue; }
    const key = resourceKey(resource);
    const previous = resources.get(key);
    resources.set(key, previous ? mergeResource(previous, resource) : resource);
  }
  return { resources: [...resources.values()], invalid };
}

export function discordUrl(resource: DiscordResource, gifFallback = false) {
  if (resource.type === 'emoji') {
    return `https://cdn.discordapp.com/emojis/${resource.id}${gifFallback ? '.gif' : '.webp?animated=true'}`;
  }
  return resource.rendition === 'gif'
    ? `https://media.discordapp.net/stickers/${resource.id}.gif?size=512`
    : `https://cdn.discordapp.com/stickers/${resource.id}.png`;
}

export async function classifyFile(file: Blob) {
  try {
    const input = await inspectStickerInput(file);
    if (input.kind !== 'unknown') return input;
  } catch (error) {
    if (error instanceof ImageFailure && ['bytes', 'dimensions'].includes(error.code)) throw new DiscordImportError('tooLarge');
    throw new DiscordImportError('invalid');
  }
  const prefix = (await file.slice(0, 64).text()).trimStart();
  throw new DiscordImportError(prefix.startsWith('{') ? 'lottie' : 'invalid');
}

export type MediaLane = 'static' | 'animation';

export async function fetchDiscordFile(resource: DiscordResource, signal: AbortSignal, gif = false) {
  if (resource.rendition === 'json') throw new DiscordImportError('lottie');
  let blob: Blob;
  try {
    const response = await fetch(discordUrl(resource, gif), { credentials: 'omit', redirect: 'error', signal });
    if (!response.ok) throw new DiscordImportError('network');
    blob = await response.blob();
  } catch {
    signal.throwIfAborted();
    throw new DiscordImportError(gif ? 'animationLost' : 'network');
  }
  const input = await classifyFile(blob);
  signal.throwIfAborted();
  if (gif && (input.kind !== 'animation' || input.format !== 'gif')) throw new DiscordImportError('animationLost');
  const format = input.kind === 'static' ? input.info.format : input.kind === 'singleGif' ? 'gif' : input.format;
  if (format === 'video' || format === 'unknown') throw new DiscordImportError('invalid');
  const suffix = format === 'gif' ? 'gif' : extension[format];
  return { input, file: new File([blob], `${resource.name ?? resource.id}.${suffix}`, {
    type: format === 'gif' ? 'image/gif' : mime[format],
  }) };
}
