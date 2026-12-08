import { afterEach, describe, expect, it, vi } from 'vitest';
import { classifyFile, discordUrl, fetchDiscordFile, parseDiscordInput } from '../src/tools/discord-to-telegram-sticker/discord';
import { DiscordStickerSession } from '../src/tools/discord-to-telegram-sticker/session';
import { StickerSession } from '../src/tools/telegram-sticker-maker/session';

const signal = () => new AbortController().signal;
const oneFrame = Uint8Array.from(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
const twoFrames = Uint8Array.of(...oneFrame.subarray(0, -1), ...oneFrame.subarray(27));
const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAEklEQVR4nGP43+DwHx9mGBkKAIxOr4HyjP72AAAAAElFTkSuQmCC', 'base64'));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Discord resource intake', () => {
  it('preserves Snowflake precision, first occurrence, and later available names', () => {
    const { resources, invalid } = parseDiscordInput([
      '18446744073709551615 <a:wave:18446744073709551615>',
      '<https://media.discordapp.net/stickers/42.gif?size=4096>、',
      'https://cdn.discordapp.com/emojis/0001.webp?animated=true；<:smile:0001>',
      'https://cdn.discordapp.com/stickers/42.png, https://cdn.discordapp.com/stickers/0001.apng',
      'https://cdn.discordapp.com.evil.test/emojis/1.png http://cdn.discordapp.com/emojis/2.png',
      'https://cdn.discordapp.com/emojis/3/more.png https://user@cdn.discordapp.com/emojis/4.png',
    ].join('\n'));
    expect(resources.map(({ type, id, name, animated }) => [type, id, name, !!animated])).toEqual([
      ['emoji', '18446744073709551615', 'wave', true],
      ['sticker', '42', undefined, false],
      ['emoji', '0001', 'smile', false],
      ['sticker', '0001', undefined, false],
    ]);
    expect(invalid).toBe(4);
    expect(resources.map(resource => discordUrl(resource))).toEqual([
      'https://cdn.discordapp.com/emojis/18446744073709551615.webp?animated=true',
      'https://media.discordapp.net/stickers/42.gif?size=512',
      'https://cdn.discordapp.com/emojis/0001.webp?animated=true',
      'https://cdn.discordapp.com/stickers/0001.png',
    ]);
  });

  it('classifies bytes and rejects a GIF fallback containing only a single frame', async () => {
    expect(await classifyFile(new File([png], 'wrong.gif'))).toMatchObject({ kind: 'static', info: { format: 'png' } });
    expect(await classifyFile(new Blob([oneFrame]))).toMatchObject({ kind: 'singleGif' });
    expect(await classifyFile(new Blob([twoFrames]))).toMatchObject({ kind: 'animation', format: 'gif' });
    const fetcher = vi.fn().mockResolvedValueOnce(new Response(oneFrame)).mockResolvedValueOnce(new Response(twoFrames));
    vi.stubGlobal('fetch', fetcher);
    const resource = { type: 'emoji', id: '42', name: 'wave' } as const;
    await expect(fetchDiscordFile(resource, signal(), true)).rejects.toMatchObject({ issue: 'animationLost' });
    expect(await fetchDiscordFile(resource, signal(), true)).toMatchObject({ file: { name: 'wave.gif', type: 'image/gif' } });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenCalledWith('https://cdn.discordapp.com/emojis/42.gif', {
      credentials: 'omit', redirect: 'error', signal: expect.any(AbortSignal),
    });
  });

  it('does not fetch explicit Lottie resources and preserves identifiable failures', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetcher);
    await expect(fetchDiscordFile({ type: 'sticker', id: '42', rendition: 'json' }, signal())).rejects.toMatchObject({ issue: 'lottie' });
    expect(fetcher).not.toHaveBeenCalled();
    await expect(fetchDiscordFile({ type: 'emoji', id: '41' }, signal())).rejects.toMatchObject({ issue: 'network' });
  });

  it('queues each lane serially, keeps the original positions, and retries failures independently', async () => {
    const order: string[] = [];
    vi.spyOn(StickerSession.prototype, 'processPending').mockImplementation(async function (this: StickerSession) {
      order.push(this.view.workflow + ':start');
      await Promise.resolve();
      order.push(this.view.workflow + ':end');
    });
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(png))
      .mockResolvedValueOnce(new Response(twoFrames))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(png));
    vi.stubGlobal('fetch', fetcher);
    const session = new DiscordStickerSession(() => {});
    session.addResources(parseDiscordInput('31 <a:wave:32> 33').resources);
    await vi.waitFor(() => expect(order).toEqual(['artwork:start', 'artwork:end', 'animation:start', 'animation:end']));
    expect(session.entries.map(({ resource, lane, issue }) => [resource?.id, lane, issue])).toEqual([
      ['31', 'static', undefined], ['32', 'animation', undefined], ['33', undefined, 'network'],
    ]);
    const existing = session.sessions.static.view.items[0];
    session.addResources(parseDiscordInput('31 32').resources);
    session.retry(session.entries[2]);
    await vi.waitFor(() => expect(session.sessions.static.view.items).toHaveLength(2));
    expect(session.sessions.static.view.items[0]).toMatchObject({ id: existing.id, revision: existing.revision, file: existing.file });
    expect(fetcher).toHaveBeenCalledTimes(4);
    session.dispose();
  });
});
