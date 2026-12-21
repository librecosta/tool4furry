import { useImagePaste } from '../image/use-image-paste';
import { stickerAccept as accept } from '../image/formats';
import { useEffect, useReducer, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { ArrowRightIcon, FolderOpenIcon, TrashIcon } from '@phosphor-icons/react';
import { localizedPath, type Locale } from '../../i18n/locale';
import { translator, type Translate } from '../../i18n/runtime';
import { MenuItem } from '../../ui/ActionMenu';
import { Button, IconButton } from '../../ui/Button';
import { InlineAlert } from '../../ui/InlineAlert';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { TextAreaField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import type { ToolProps } from '../types';
import { packDefaults } from '../telegram-sticker-maker/pack';
import { needsClip, StickerClipDialog } from '../telegram-sticker-maker/QuickClipEditor';
import { StickerActionsMenu, StickerCardContent } from '../telegram-sticker-maker/StickerCollection';
import { DeliveryFeedback, StickerAssetName, StickerDelivery, useStickerDelivery,
  type StickerDeliveryState } from '../telegram-sticker-maker/StickerDelivery';
import { canRetry, StickerFeedback } from '../telegram-sticker-maker/StickerFeedback';
import type { StickerItem } from '../telegram-sticker-maker/session';
import type { StickerTarget } from '../telegram-sticker-maker/spec';
import mediaNotice from '../video-frame-extractor/mediabunny.NOTICE.txt?url&no-inline';
import animationNotice from '../telegram-sticker-maker/animation.NOTICE.txt?url&no-inline';
import shared from '../telegram-sticker-maker/TelegramStickerMaker.module.scss';
import { parseDiscordInput, type MediaLane } from './discord';
import { DiscordStickerSession, type DiscordEntry } from './session';
import s from './DiscordToTelegramSticker.module.scss';

const targets = ['sticker', 'emoji', 'icon'] as const;
const example = '<a:wave:661970504755970058>\nhttps://cdn.discordapp.com/stickers/883486529794748497.png';
const noSelection = new Set<number>();
const laneLabels = { static: 'discord-to-telegram-sticker.static', animation: 'discord-to-telegram-sticker.animation' } as const;
const importLabels = {
  waiting: 'discord-to-telegram-sticker.waiting',
  fetching: 'discord-to-telegram-sticker.fetching',
  reading: 'discord-to-telegram-sticker.reading',
  network: 'discord-to-telegram-sticker.network',
  invalid: 'discord-to-telegram-sticker.invalid',
  animationLost: 'discord-to-telegram-sticker.animationLost',
  lottie: 'discord-to-telegram-sticker.lottie',
  tooLarge: 'telegram-sticker-maker.tooLarge',
} as const;

function ConversionGroup({ lane, converter, delivery, locale, t, supplyFile, chooseClip, playing, setPlaying }: {
  lane: MediaLane; converter: DiscordStickerSession; delivery: StickerDeliveryState; locale: Locale; t: Translate;
  supplyFile: (entry: DiscordEntry) => void; chooseClip?: (item: StickerItem) => void;
  playing?: number; setPlaying: Dispatch<SetStateAction<number | undefined>>;
}) {
  const session = converter.sessions[lane];
  const { view } = session;
  if (!view.items.length) return null;
  const single = view.items.length === 1;
  const singlePlan = single ? delivery.plan(undefined, packDefaults) : undefined;
  const entries = new Map(converter.entries.filter(entry => entry.lane === lane).map(entry => [entry.itemId, entry]));
  const title = t(laneLabels[lane]);
  return <section className={shared.collectionGrid} data-discord-lane={lane} aria-label={title}>
    <header className={shared.collectionGridHeader}>
      <div className={shared.collectionSummary}>
        <h2 className={s.heading}>{title}</h2>
        <span>{t('telegram-sticker-maker.itemCount', { count: view.items.length })}</span>
      </div>
      {singlePlan ? <div className={shared.download}>
        <Button variant="primary" size="sm" disabled={!singlePlan.count || delivery.job.busy}
          onClick={() => delivery.start(undefined, packDefaults)}>{t('telegram-sticker-maker.export')}</Button>
        <DeliveryFeedback job={delivery.job} t={t} />
      </div> : <StickerDelivery delivery={delivery} selected={noSelection} view={view} t={t} />}
    </header>
    {view.active?.progress && <StickerFeedback item={view.active} session={session} t={t} locale={locale} />}
    <ul className={shared.stickerGrid}>
      {view.items.map(item => {
        const entry = entries.get(item.id);
        if (!entry) return null;
        const ids = new Set([item.id]);
        const trim = item.media && chooseClip ? () => { setPlaying(undefined); chooseClip(item); } : undefined;
        return <li key={entry.key} className={shared.stickerCard} data-sticker-state={item.state} data-discord-entry={entry.key}>
          <StickerCardContent item={item} t={t} locale={locale} playing={playing} setPlaying={setPlaying} trim={trim}
            name={<StickerAssetName item={item} t={t} onRename={name => converter.rename(entry, name)} />}>
            <StickerActionsMenu item={item} t={t} replace={() => supplyFile(entry)} remove={() => {
              delivery.job.invalidate();
              converter.remove(entry);
            }}>
              {item.output?.status === 'ready' && <MenuItem label={t('telegram-sticker-maker.export')} disabled={delivery.job.busy}
                onSelect={() => delivery.start(ids, packDefaults)} />}
              {trim && !needsClip(item) && <MenuItem label={t('telegram-sticker-maker.chooseClip')} onSelect={trim} />}
              {(item.state === 'processing' || item.state === 'queued') &&
                <MenuItem label={t('telegram-sticker-maker.cancel')} onSelect={() => session.cancel(ids)} />}
              {!entry.intake && (item.state === 'failed' || item.state === 'cancelled') ? <MenuItem label={t('telegram-sticker-maker.retry')} onSelect={() => {
                if (canRetry(item)) { session.retry(ids); converter.process(); }
                else converter.retry(entry);
              }} /> : null}
            </StickerActionsMenu>
          </StickerCardContent>
        </li>;
      })}
    </ul>
  </section>;
}

export default function DiscordToTelegramSticker({ region, locale }: ToolProps) {
  const t = translator(locale);
  const [, refresh] = useReducer(value => value + 1, 0);
  const [converter] = useState(() => new DiscordStickerSession(refresh));
  const [input, setInput] = useState(example);
  const [invalid, setInvalid] = useState(0);
  const [clipId, setClipId] = useState<number>();
  const [playing, setPlaying] = useState<number>();
  const fileInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<DiscordEntry>(undefined);
  const staticDelivery = useStickerDelivery(converter.sessions.static, locale);
  const videoDelivery = useStickerDelivery(converter.sessions.animation, locale);
  const animation = converter.sessions.animation;
  const clipItem = animation.view.items.find(item => item.id === clipId && item.media);
  const importing = converter.entries.filter(entry => entry.itemId === undefined);

  useEffect(() => () => converter.dispose(), [converter]);

  const supplyFile = (entry?: DiscordEntry) => {
    const picker = fileInput.current;
    if (!picker) return;
    replacing.current = entry;
    picker.multiple = !entry;
    picker.click();
  };
  const convert = () => {
    const parsed = parseDiscordInput(input);
    setInvalid(parsed.invalid);
    converter.addResources(parsed.resources);
  };

  useImagePaste(files => converter.addFiles(files), accept);
  return <section className={shared.shell} aria-labelledby="tool-heading" data-discord-sticker>
    {animation.view.items.length > 0 && <><link rel="license" href={mediaNotice} /><link rel="license" href={animationNotice} /></>}
    <form className={s.intake} onSubmit={event => { event.preventDefault(); convert(); }}>
      <TextAreaField label={t('discord-to-telegram-sticker.resources')} value={input}
        labelAction={<a className={s.editLink} href={localizedPath('/tools/telegram-sticker-maker/', region, locale)}>
          <span className={s.editLinkText}>{t('discord-to-telegram-sticker.editMore')}</span>
          <ArrowRightIcon size={16} aria-hidden />
        </a>}
        onChange={value => { setInput(value); setInvalid(0); }} rows={4}
        placeholder={t('discord-to-telegram-sticker.placeholder')} spellCheck={false} autoCapitalize="none" />
      <div className={s.intakeToolbar}>
        <div className={shared.actionRow}>
          <Button type="button" size="compact" variant="ghost" onClick={() => { setInput(example); setInvalid(0); }}>
            {t('discord-to-telegram-sticker.example')}
          </Button>
          {input && <Button type="button" size="compact" variant="ghost" onClick={() => { setInput(''); setInvalid(0); }}>
            {t('discord-to-telegram-sticker.clear')}
          </Button>}
          <Button type="button" size="compact" variant="ghost" onClick={() => supplyFile()}>
            <FolderOpenIcon size={16} aria-hidden />{t('discord-to-telegram-sticker.addFiles')}
          </Button>
        </div>
        <div className={shared.actionRow}>
          <SegmentedControl<StickerTarget> label={t('telegram-sticker-maker.target')} density="compact"
            value={converter.sessions.static.view.target}
            items={targets.map(value => ({ value, label: t(`telegram-sticker-maker.${value}`) }))}
            onValueChange={value => {
              if (value === converter.sessions.static.view.target) return;
              staticDelivery.job.invalidate();
              videoDelivery.job.invalidate();
              converter.setTarget(value);
            }} />
          <Button type="submit" variant="primary" size="sm" disabled={!input.trim()}>{t('discord-to-telegram-sticker.convert')}</Button>
        </div>
      </div>
      {invalid > 0 && <InlineAlert tone="warning" announce="polite">{t('discord-to-telegram-sticker.invalidInput', { count: invalid })}</InlineAlert>}
    </form>
    {importing.length > 0 && <section className={s.imports} aria-label={t('discord-to-telegram-sticker.imports')}>
      <h2 className={s.heading}>{t('discord-to-telegram-sticker.imports')}</h2>
      <ul>
        {importing.map(entry => {
          const name = entry.name ?? entry.resource?.name ?? entry.resource?.id ?? entry.local?.name;
          const label = t(importLabels[entry.issue ?? entry.intake ?? 'waiting']);
          const remove = t('telegram-sticker-maker.removeAsset');
          return <li key={entry.key} data-discord-entry={entry.key} data-import-status={entry.issue ?? entry.intake}>
            <div className={s.importText}><strong title={name}>{name}</strong><span role="status">{label}</span></div>
            <div className={shared.actionRow}>
              {entry.resource && entry.issue && entry.issue !== 'lottie' &&
                <Button size="compact" variant="ghost" onClick={() => converter.retry(entry)}>{t('telegram-sticker-maker.retry')}</Button>}
              {entry.issue && <Button size="compact" variant="ghost" onClick={() => supplyFile(entry)}>
                {t('discord-to-telegram-sticker.localInstead')}
              </Button>}
              <Tooltip content={remove}><IconButton size="compact" variant="ghost" label={remove} onClick={() => converter.remove(entry)}>
                <TrashIcon size={16} aria-hidden />
              </IconButton></Tooltip>
            </div>
          </li>;
        })}
      </ul>
    </section>}
    <ConversionGroup lane="static" converter={converter} delivery={staticDelivery} locale={locale} t={t} supplyFile={supplyFile}
      setPlaying={setPlaying} />
    <ConversionGroup lane="animation" converter={converter} delivery={videoDelivery} locale={locale} t={t} supplyFile={supplyFile}
      chooseClip={item => setClipId(item.id)} playing={playing} setPlaying={setPlaying} />
    <StickerClipDialog item={clipItem} view={animation.view} session={animation} t={t}
      close={() => setClipId(undefined)} onUse={() => { videoDelivery.job.invalidate(); converter.process(); }} />
    <input hidden type="file" multiple ref={fileInput} accept={accept} aria-label={t('discord-to-telegram-sticker.addFiles')}
      onChange={event => {
        const files = Array.from(event.currentTarget.files ?? []);
        const entry = replacing.current;
        replacing.current = undefined;
        if (entry && files[0]) {
          if (entry.lane === 'static') staticDelivery.job.invalidate();
          if (entry.lane === 'animation') videoDelivery.job.invalidate();
          converter.supplyFile(entry, files[0]);
        } else if (!entry) converter.addFiles(files);
        event.currentTarget.value = '';
      }} />
  </section>;
}
