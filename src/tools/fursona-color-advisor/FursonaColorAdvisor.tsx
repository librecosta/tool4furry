import { memo, useCallback, useEffect, useEffectEvent, useMemo, useReducer, useRef, useState,
  type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import {
  ArrowCounterClockwiseIcon, ArrowUUpLeftIcon, ArrowUUpRightIcon, CheckIcon,
  CopyIcon, DownloadSimpleIcon, EyedropperIcon, LinkSimpleIcon, LockIcon, LockOpenIcon, PaletteIcon, ShuffleIcon,
} from '@phosphor-icons/react';
import { translator, type Translate } from '../../i18n/runtime';
import { Button, IconButton } from '../../ui/Button';
import { HexColorPicker } from '../../ui/color-picker/HexColorPicker';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { Spinner } from '../../ui/Spinner';
import { TextAreaField, TextField } from '../../ui/TextField';
import { Tooltip } from '../../ui/Tooltip';
import { useToast } from '../../ui/Toast';
import { saveBlob } from '../general/ui';
import { normalizeHex } from '../image/color';
import { extension, type NativeImageFormat } from '../image/types';
import { useScreenColorPicker } from '../image/use-screen-color-picker';
import type { ToolProps } from '../types';
import { cardFonts, cardInk, cardSize, drawCard, exportCard, invalidateCardLayout, loadCardBrand, loadCardFonts } from './card';
import { applyPreset, canRegenerate, cardBackgrounds, createPalette, initialPalette, paletteFromHash, paletteHistory, regenerate,
  selectTemplate, setCardBackground, setSlotColor, shareUrl, slots, textLimits, type Colors, type Edit, type Palette, type Slot } from './palette';
import { cachedTemplateArt, defaultTemplate, isSlot, loadTemplateArt, styles, templateIds, templates,
  type CharacterArt, type Style, type TemplateId } from './templates';
import dragonPortrait from './templates/dragon.webp?url&no-inline';
import hyenaPortrait from './templates/hyena.webp?url&no-inline';
import jaguarPortrait from './templates/jaguar.webp?url&no-inline';
import lionPortrait from './templates/lion.webp?url&no-inline';
import sharkPortrait from './templates/shark.webp?url&no-inline';
import snowLeopardPortrait from './templates/snow-leopard.webp?url&no-inline';
import tigerPortrait from './templates/tiger.webp?url&no-inline';
import wolfPortrait from './templates/wolf.webp?url&no-inline';
import s from './FursonaColorAdvisor.module.scss';

const backgrounds = ['lightBg', 'darkBg', 'transparentBg'] as const;
const initials = { past: [], present: initialPalette, future: [] };
const styleLabels = {
  classic: 'fursona-color-advisor.classic',
  glacier: 'fursona-color-advisor.glacier',
  twilight: 'fursona-color-advisor.twilight',
  forest: 'fursona-color-advisor.forest',
  pastel: 'fursona-color-advisor.pastel',
  dark: 'fursona-color-advisor.dark',
  neon: 'fursona-color-advisor.neon',
  crimson: 'fursona-color-advisor.crimson',
  royal: 'fursona-color-advisor.royal',
  tidal: 'fursona-color-advisor.tidal',
  random: 'fursona-color-advisor.random',
} as const;
const cardBackgroundLabels = {
  warmWhite: 'fursona-color-advisor.warmWhite',
  white: 'fursona-color-advisor.white',
  mistGray: 'fursona-color-advisor.mistGray',
  blueGray: 'fursona-color-advisor.blueGray',
  lavender: 'fursona-color-advisor.lavender',
  charcoal: 'fursona-color-advisor.charcoal',
} as const;
const backgroundLabels = {
  lightBg: 'fursona-color-advisor.lightBg',
  darkBg: 'fursona-color-advisor.darkBg',
  transparentBg: 'fursona-color-advisor.transparentBg',
} as const;
const portraits = {
  wolf: wolfPortrait,
  dragon: dragonPortrait,
  jaguar: jaguarPortrait,
  tiger: tigerPortrait,
  'snow-leopard': snowLeopardPortrait,
  hyena: hyenaPortrait,
  shark: sharkPortrait,
  lion: lionPortrait,
} satisfies Record<TemplateId, string>;
const exportFormats = [
  { value: 'jpeg', label: 'JPG' }, { value: 'png', label: 'PNG' }, { value: 'webp', label: 'WebP' },
] as const;

// Start the initial art request during tool import so it overlaps React hydration.
if (typeof window !== 'undefined') {
  try {
    const initialTemplate = paletteFromHash(window.location.hash)?.template ?? defaultTemplate;
    void loadTemplateArt(initialTemplate).catch(() => { /* The workbench owns loading feedback and retries. */ });
  } catch { /* The workbench reports invalid share links. */ }
}

function ActionButton({ children, ...props }: Omit<ComponentProps<typeof IconButton>, 'children'> & { children: ReactNode }) {
  return <Tooltip content={props.label}><IconButton variant="ghost" size="sm" {...props}>{children}</IconButton></Tooltip>;
}

const CharacterPaths = memo(function CharacterPaths({ art }: { art: CharacterArt }) {
  return art.paths.map(({ d, fill, opacity }, index) => {
    const slot = isSlot(fill) ? fill : undefined;
    return <path key={index} d={d} fill={slot ? `var(--fursona-${slot})` : fill} opacity={opacity} data-region={slot} />;
  });
});

const CharacterPreview = memo(function CharacterPreview({ art, colors, label, select }: {
  art: CharacterArt; colors: Colors; label: string; select: (slot: Slot) => void;
}) {
  const style = Object.fromEntries(slots.map(slot => [`--fursona-${slot}`, colors[slot]])) as CSSProperties;
  return <svg role="img" aria-label={label} className={s.character} style={style}
    onContextMenu={event => event.preventDefault()} onDragStart={event => event.preventDefault()}
    onClick={event => {
      const slot = (event.target as Element).getAttribute('data-region') as Slot | null;
      if (slot) select(slot);
    }}
    viewBox={`0 0 ${art.view.width} ${art.view.height}`} fillRule="evenodd">
    <CharacterPaths art={art} />
  </svg>;
});

function InlineField({ label, value, placeholder, kind, maxLength, invalid, readOnly, commit }: {
  label: string; value: string; placeholder?: string; kind: string; maxLength: number; invalid?: boolean;
  readOnly?: boolean;
  commit: (value: string) => void;
}) {
  const [draft, setDraft] = useState<string>();
  const restoreFocus = useRef(false);
  const className = [s.inlineValue, kind].join(' ');
  const text = value || placeholder;

  if (readOnly) return <span className={className}>{text}</span>;

  if (draft !== undefined) {
    const finish = (save: boolean, focus = false) => {
      restoreFocus.current = focus;
      setDraft(undefined);
      if (save && draft !== value) commit(draft);
    };
    return <input autoFocus aria-label={label} aria-invalid={invalid && !normalizeHex(draft) || undefined}
      className={[className, s.inlineEdit].join(' ')} value={draft} placeholder={placeholder} maxLength={maxLength}
      spellCheck={false} autoComplete="off"
      onChange={event => setDraft(event.target.value)}
      onBlur={event => {
        const next = event.relatedTarget;
        finish(!(next instanceof Element && next.closest(`.${s.templates} button[aria-pressed="false"]`)));
      }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
        event.preventDefault();
        event.stopPropagation();
        finish(event.key === 'Enter', true);
      }} />;
  }

  return <button type="button" className={className} aria-label={label} aria-description={text}
    ref={button => {
      if (!button || !restoreFocus.current) return;
      restoreFocus.current = false;
      button.focus();
    }}
    onClick={() => setDraft(value)}>
    {text}
  </button>;
}

function PaletteSlot({ slot, name, palette, active, t, locale, select, commit, copy, badHex, setPickerColor,
  onColor, onLock, onPick, picking }: {
  slot: Slot; name: string; palette: Palette; active: boolean; t: Translate; locale: string;
  select: () => void; commit: (edit: Edit) => void; copy: (value: string) => void; badHex: () => void;
  setPickerColor: (slot: Slot, value?: string) => void;
  onColor: (value: string) => void; onLock: () => void; onPick?: () => void; picking: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hasPreview = useRef(false);
  const editLabel = t('fursona-color-advisor.editColor', { slot: name });
  const lockLabel = t('fursona-color-advisor.lock', { slot: name });
  const hex = palette.colors[slot];
  const locked = palette.locked[slot];
  useEffect(() => {
    if (locked) {
      hasPreview.current = false;
      setOpen(false);
    }
  }, [locked]);
  const setColor = (value: string) => {
    if (locked) return;
    if (normalizeHex(value)) onColor(value);
    else badHex();
  };
  const clearPreview = () => {
    hasPreview.current = false;
    setPickerColor(slot);
  };
  return <div className={s.slot} data-slot-row={slot} data-active={active || undefined} tabIndex={-1}
    onFocus={select}>
    <Popover.Root open={open && !locked} onOpenChange={value => {
      setOpen(value && !locked);
      if (!value) clearPreview();
    }}>
      <Popover.Trigger render={<IconButton label={editLabel} variant="ghost" className={s.swatch} disabled={locked}>
        <span style={{ backgroundColor: hex }} aria-hidden />
      </IconButton>} />
      <Popover.Portal>
        <Popover.Positioner className={s.positioner} sideOffset={8} align="start" collisionPadding={12}>
          <Popover.Popup className={s.popup} aria-label={editLabel}>
            <HexColorPicker color={hex} label={editLabel} lang={locale} onChange={color => {
              const next = normalizeHex(color);
              if (locked || !next) return;
              hasPreview.current = true;
              setPickerColor(slot, next);
            }} onChangeEnd={value => {
              if (!hasPreview.current) return;
              clearPreview();
              setColor(value);
            }} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
    <div className={s.slotFields}>
      <InlineField label={t('fursona-color-advisor.slotName', { slot: name })} value={palette.labels[slot]} placeholder={name}
        kind={s.slotName} maxLength={textLimits.label} commit={value => commit(current => ({
          ...current, labels: { ...current.labels, [slot]: value.trim() },
        }))} />
      <InlineField key={String(locked)} label={t('fursona-color-advisor.hex', { slot: name })} value={hex}
        kind={s.hex} maxLength={7} invalid readOnly={locked} commit={setColor} />
    </div>
    <div className={s.slotActions}>
      {onPick && <ActionButton label={t('fursona-color-advisor.pick', { slot: name })} disabled={locked} loading={picking} onClick={onPick}>
        <EyedropperIcon size={18} aria-hidden />
      </ActionButton>}
      <ActionButton label={lockLabel} aria-pressed={locked} onClick={() => {
        clearPreview();
        setOpen(false);
        onLock();
      }}>
        {locked ? <LockIcon size={18} aria-hidden /> : <LockOpenIcon size={18} aria-hidden />}
      </ActionButton>
      <ActionButton label={t('fursona-color-advisor.copy', { slot: name })} onClick={() => copy(hex)}>
        <CopyIcon size={18} aria-hidden />
      </ActionButton>
    </div>
  </div>;
}

function CardBackgroundControl({ preview, t, locale, onPreview, onChange }: {
  preview: string; t: Translate; locale: string;
  onPreview: (color?: string) => void;
  onChange: (color: string) => void;
}) {
  const [input, setInput] = useState<string>();
  const label = t('fursona-color-advisor.cardBackground');
  const customLabel = t('fursona-color-advisor.customBackground');
  const custom = !Object.values<string>(cardBackgrounds).includes(preview);
  const finish = (value?: string) => {
    setInput(undefined);
    onPreview();
    if (value) onChange(value);
  };
  return <div className={s.cardBackground}>
    <span>{label}</span>
    <div className={s.cardBackgroundChoices} role="group" aria-label={label}>
      {Object.entries(cardBackgrounds).map(([key, value]) => {
        const name = t(cardBackgroundLabels[key as keyof typeof cardBackgrounds]);
        const selected = value === preview;
        return <Tooltip key={key} content={name}>
          <IconButton variant="ghost" size="compact" label={name} aria-pressed={selected}
            onClick={() => finish(value)}>
            <span aria-hidden className={s.backgroundChip} style={{ backgroundColor: value, color: cardInk(value).text }}>
              {selected && <CheckIcon size={15} weight="bold" />}
            </span>
          </IconButton>
        </Tooltip>;
      })}
      <Popover.Root onOpenChange={open => { if (!open) finish(); }}>
        <Tooltip content={customLabel}>
          <Popover.Trigger render={<IconButton variant="ghost" size="compact" label={customLabel} aria-pressed={custom}>
            <PaletteIcon size={18} aria-hidden />
          </IconButton>} />
        </Tooltip>
        <Popover.Portal>
          <Popover.Positioner className={s.positioner} sideOffset={8} align="end" collisionPadding={12}>
            <Popover.Popup className={`${s.popup} ${s.backgroundPopup}`} aria-label={customLabel}>
              <HexColorPicker color={preview} label={customLabel} lang={locale}
                onChange={value => onPreview(normalizeHex(value))} onChangeEnd={finish} />
              <TextField label="HEX" className={s.backgroundHex} value={input ?? preview} maxLength={7}
                spellCheck={false} autoComplete="off"
                error={input && !normalizeHex(input) ? t('fursona-color-advisor.invalidHex') : undefined}
                onChange={value => {
                  setInput(value);
                  const hex = normalizeHex(value);
                  if (hex) onPreview(hex);
                }}
                onBlur={() => { if (input !== undefined) finish(normalizeHex(input)); }}
                onKeyDown={event => {
                  if (input === undefined || event.nativeEvent.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
                  event.preventDefault();
                  event.stopPropagation();
                  finish(event.key === 'Enter' ? normalizeHex(input) : undefined);
                }} />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  </div>;
}

export default function FursonaColorAdvisor({ locale }: ToolProps) {
  const t = translator(locale);
  const { notify } = useToast();
  const [history, dispatch] = useReducer(paletteHistory, initials);
  const [active, setActive] = useState<Slot>();
  const [background, setBackground] = useState<(typeof backgrounds)[number]>('lightBg');
  const [draft, setDraft] = useState<{ slot: Slot; hex: string }>();
  const [cardBackgroundDraft, setCardBackgroundDraft] = useState<string>();
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState<NativeImageFormat>('png');
  const [brand, setBrand] = useState<Awaited<ReturnType<typeof loadCardBrand>>>();
  const [shareReady, setShareReady] = useState(false);
  const [artStatus, setArtStatus] = useState<{ id: TemplateId; failed: boolean }>();
  const editor = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLCanvasElement>(null);
  const paintFrame = useRef(0);
  const { available, picking, pick, cancel: cancelPick } = useScreenColorPicker<Slot>();
  const commit = (edit: Edit) => dispatch({ type: 'edit', edit });
  const cancelColorEdits = () => {
    cancelPick();
    setDraft(undefined);
    setCardBackgroundDraft(undefined);
  };
  const generate = (style?: 'random') => {
    // Sample once outside React. Each replay starts from the same rolls.
    const values = Array.from({ length: 3 + 3 * slots.length }, () => Math.random());
    commit(current => {
      let index = 0;
      return regenerate(style ? { ...current, style } : current, () => values[index++]);
    });
  };
  const palette = history.present;
  const { template } = palette;
  const { name, uses } = templates[template];
  const art = shareReady ? cachedTemplateArt(template) : undefined;
  const artFailed = artStatus?.id === template && artStatus.failed;
  const templateName = t(name);
  const names = useMemo(() => uses.map(use => t(use)), [uses, t]);
  const view = useMemo(() => draft ? setSlotColor(palette, draft.slot, draft.hex) : palette, [palette, draft]);
  const preview = cardBackgroundDraft ? setCardBackground(view, cardBackgroundDraft) : view;
  const labels = useMemo(() => Object.fromEntries(
    slots.map((slot, index) => [slot, palette.labels[slot] || names[index]]),
  ) as Record<Slot, string>, [names, palette.labels]);

  const readHash = useEffectEvent(() => {
    try {
      const shared = paletteFromHash(window.location.hash);
      if (shared) {
        cancelColorEdits();
        setActive(undefined);
        commit(() => shared);
      }
    } catch {
      notify({ title: t('fursona-color-advisor.shareError'), type: 'error' });
    }
  });
  useEffect(() => {
    readHash();
    setShareReady(true);
    const onHash = () => readHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    if (!shareReady || art || artFailed) return;
    let active = true;
    void loadTemplateArt(template).then(() => {
      if (active) setArtStatus({ id: template, failed: false });
    }, () => {
      if (active) setArtStatus({ id: template, failed: true });
    });
    return () => { active = false; };
  }, [shareReady, art, artFailed, template]);

  const selectSlot = useCallback((slot: Slot) => {
    setActive(slot);
    const row = editor.current?.querySelector<HTMLElement>(`[data-slot-row="${slot}"]`);
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'nearest' });
  }, []);

  const copy = (value: string) => {
    void (async () => {
      try {
        await navigator.clipboard.writeText(value);
        notify({ title: t('fursona-color-advisor.copied'), type: 'success' });
      } catch {
        notify({ title: t('fursona-color-advisor.copyError'), type: 'error' });
      }
    })();
  };

  const download = async () => {
    if (!card.current || !art) return;
    setExporting(true);
    try {
      const fonts = cardFonts(card.current);
      const assets = brand ?? await loadCardBrand();
      if (!brand) setBrand(assets);
      saveBlob(await exportCard(art, palette, labels, fonts, locale, format, assets), `fursona-palette.${extension[format]}`);
    } catch {
      notify({ title: t('fursona-color-advisor.exportError'), type: 'error' });
    } finally {
      setExporting(false);
    }
  };

  const paintPreview = useEffectEvent(() => {
    const canvas = card.current;
    if (!canvas) return;
    if (art) drawCard(canvas, art, preview, labels, cardFonts(canvas), locale, brand);
    else canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  });
  const schedulePreview = useEffectEvent(() => {
    if (paintFrame.current) return;
    paintFrame.current = requestAnimationFrame(() => {
      paintFrame.current = 0;
      paintPreview();
    });
  });
  const prepareFonts = useEffectEvent(() => {
    const canvas = card.current;
    return canvas && loadCardFonts(cardFonts(canvas), palette, labels);
  });
  useEffect(() => {
    schedulePreview();
  }, [art, preview.colors, preview.cardBackground, palette.name, palette.description, labels, locale, brand]);
  useEffect(() => () => {
    cancelAnimationFrame(paintFrame.current);
    paintFrame.current = 0;
  }, []);
  useEffect(() => {
    let active = true;
    void loadCardBrand().then(assets => {
      if (active) setBrand(assets);
    }).catch(() => { /* Download can retry a failed asset load. */ });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void prepareFonts()?.then(loaded => {
        const canvas = card.current;
        if (!loaded || !canvas) return;
        invalidateCardLayout(canvas);
        schedulePreview();
      }).catch(() => { /* The preview uses available system fonts. */ });
    });
    return () => cancelAnimationFrame(frame);
  }, [locale, palette.name, palette.description, labels]);

  return <div className={s.workspace}>
    <div className={s.toolbar}>
      <div className={s.styles}>
        <h2>{t('fursona-color-advisor.style')}</h2>
        <SegmentedControl density="compact" className={s.presets} label={t('fursona-color-advisor.style')}
          value={palette.style} items={styles.map(value => ({ value, label: t(styleLabels[value]) }))}
          onValueChange={(style: Style) => {
            cancelColorEdits();
            if (style !== 'random') commit(current => applyPreset(current, style));
            else if (palette.style !== 'random') generate('random');
          }} />
      </div>
      <div className={s.toolbarActions}>
        <Button variant="secondary" size="sm" disabled={!canRegenerate(palette)}
          onClick={() => {
            cancelColorEdits();
            generate();
          }}>
          <ShuffleIcon size={18} aria-hidden />{t('fursona-color-advisor.regenerate')}
        </Button>
        <ActionButton label={t('fursona-color-advisor.undo')} disabled={!history.past.length} onClick={() => {
          cancelColorEdits();
          if (history.past.at(-1)?.template !== palette.template) setActive(undefined);
          dispatch({ type: 'undo' });
        }}>
          <ArrowUUpLeftIcon size={18} aria-hidden />
        </ActionButton>
        <ActionButton label={t('fursona-color-advisor.redo')} disabled={!history.future.length} onClick={() => {
          cancelColorEdits();
          if (history.future[0]?.template !== palette.template) setActive(undefined);
          dispatch({ type: 'redo' });
        }}>
          <ArrowUUpRightIcon size={18} aria-hidden />
        </ActionButton>
        <ActionButton label={t('fursona-color-advisor.reset')} onClick={() => {
          cancelColorEdits();
          commit(current => createPalette(current.template));
        }}>
          <ArrowCounterClockwiseIcon size={18} aria-hidden />
        </ActionButton>
      </div>
    </div>

    <div className={s.editor}>
      <div className={s.stage} data-background={background} onClick={event => {
        if (!(event.target instanceof Element) || !event.target.closest('[data-region], button')) setActive(undefined);
      }}>
        {art ? <CharacterPreview art={art} colors={view.colors} label={t('fursona-color-advisor.preview', { name: templateName })}
          select={selectSlot} /> : <div className={`${s.character} ${s.artPlaceholder}`}>
          {artFailed ? <>
            <p role="status">{t('fursona-color-advisor.artError', { name: templateName })}</p>
            <Button variant="secondary" size="sm" onClick={() => setArtStatus(undefined)}>{t('fursona-color-advisor.retryArt')}</Button>
          </> : <Spinner label={t('fursona-color-advisor.loadingArt', { name: templateName })} />}
        </div>}
        <SegmentedControl density="compact" className={s.backgrounds} label={t('fursona-color-advisor.background')}
          value={background} items={backgrounds.map(value => ({ value, label: t(backgroundLabels[value]) }))}
          onValueChange={setBackground} />
      </div>
      <section className={s.slots} ref={editor} aria-label={t('fursona-color-advisor.colors')}>
        <SegmentedControl className={s.templates} itemClassName={s.templateButton} density="compact"
          label={t('fursona-color-advisor.template')} value={palette.template}
          items={templateIds.map(id => ({ value: id, label: <>
            <img src={portraits[id]} alt="" width={35} height={35} draggable={false} />
            <span>{t(templates[id].name)}</span>
          </> }))}
          onValueChange={id => {
            if (id === palette.template) return;
            cancelColorEdits();
            setActive(undefined);
            commit(current => selectTemplate(current, id));
          }} />
        {slots.map((slot, index) => <PaletteSlot key={`${palette.template}:${slot}`} slot={slot} name={names[index]} palette={view}
          active={active === slot} t={t} locale={locale}
          select={() => setActive(slot)} commit={commit} copy={copy}
          badHex={() => notify({ title: t('fursona-color-advisor.invalidHex'), type: 'error' })}
          setPickerColor={(key, hex) => {
            if (hex) cancelPick(key);
            setDraft(current => hex ? { slot: key, hex } : current?.slot === key ? undefined : current);
          }}
          onColor={hex => {
            cancelPick(slot);
            commit(current => setSlotColor(current, slot, hex));
          }}
          onLock={() => {
            cancelPick(slot);
            commit(current => ({ ...current, locked: { ...current.locked, [slot]: !current.locked[slot] } }));
          }}
          picking={picking === slot}
          onPick={available ? () => {
            if (!palette.locked[slot]) void pick(slot,
              hex => commit(current => setSlotColor(current, slot, hex)),
              () => notify({ title: t('fursona-color-advisor.pickError'), type: 'error' }),
            );
          } : undefined} />)}
      </section>
    </div>

    <section className={s.delivery}>
      <div className={s.deliveryHeader}>
        <h2>{t('fursona-color-advisor.card')}</h2>
        <div className={s.toolbarActions}>
          <ActionButton label={t('fursona-color-advisor.copyAll')}
            onClick={() => copy(slots.map(slot => `${labels[slot]}: ${palette.colors[slot]}`).join('\n'))}>
            <CopyIcon size={18} aria-hidden />
          </ActionButton>
          <ActionButton label={t('fursona-color-advisor.share')} onClick={() => copy(shareUrl(window.location.href, palette))}>
            <LinkSimpleIcon size={18} aria-hidden />
          </ActionButton>
        </div>
      </div>
      <div className={s.cardLayout}>
        <canvas className={s.card} ref={card} width={cardSize.width} height={cardSize.height} role="img"
          aria-label={t('fursona-color-advisor.cardPreview')} style={{ backgroundColor: preview.cardBackground }} />
        <div className={s.details}>
          <TextField label={t('fursona-color-advisor.name')} value={palette.name}
            maxLength={textLimits.name} onChange={name => commit(current => ({ ...current, name }))} />
          <TextAreaField label={t('fursona-color-advisor.description')} value={palette.description}
            maxLength={textLimits.description} rows={3} onChange={description => commit(current => ({ ...current, description }))} />
          <CardBackgroundControl preview={preview.cardBackground} t={t} locale={locale} onPreview={setCardBackgroundDraft}
            onChange={color => commit(current => setCardBackground(current, color))} />
          <SegmentedControl layout="fill" label={t('fursona-color-advisor.format')} value={format}
            items={exportFormats} onValueChange={setFormat} />
          <Button variant="primary" loading={exporting} disabled={!art} onClick={() => void download()}>
            <DownloadSimpleIcon size={18} aria-hidden />{t('fursona-color-advisor.download')}
          </Button>
        </div>
      </div>
    </section>
  </div>;
}
