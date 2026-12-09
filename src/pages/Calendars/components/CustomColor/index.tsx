import {useEffect, useId, useMemo, useRef, useState} from 'react';

import CheckIcon from '@/components/ui/icons/CheckIcon';
import WarningIcon from '@/components/ui/icons/WarningIcon';
import {getContrastInk, isPaletteColor, toCalendarColor} from '@/services/calendars';
import {findNearestColor, getCalendarColorError} from '@/services/colorDistance';
import {CALENDAR_PALETTE} from '@/services/constants';
import {TOklch, hexToOklch, oklchToHex} from '@/services/oklch';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import ColorStrip from './ColorStrip';
import {TStripSample} from './ColorStrip/types';
import {TCustomColorProps} from './types';

const CUSTOM_COLOR_GRADIENT = 'conic-gradient(#e046e8, #facc15, #c2410c, #be185d, #8b5cf6, #e046e8)';
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

// The lightness strip's ends (OKLab lightness): a little past the allowed range on both sides, so its refused ends show
const SHADE_MIN = 0.25;
const SHADE_MAX = 0.99;
// A grey has no hue to turn: the hue strip runs at least this chroma, so moving it gives the colour one
const HUE_MIN_CHROMA = 0.1;
// Points along each strip, for its ribbon and its hatched stretches: every 5° of hue, every 1.85% of lightness
const HUE_SAMPLES = 73;
const SHADE_SAMPLES = 41;

const FALLBACK: TOklch = {l: 0.6, c: 0.2, h: 295};
const toOklch = (color: string) => hexToOklch(color) ?? FALLBACK;

const sample = (color: TOklch): TStripSample => {
  const hex = oklchToHex(color);

  return {color: hex, isAllowed: getCalendarColorError(hex) === null};
};

// A colour of the user's own, beside the named palette. It starts from the colour saved now, as a hue and a lightness
// on two strips, so a custom colour is that colour turned, not one found from nothing; the stretches a calendar can't
// take are hatched on both. The tile is the system colour picker and the field takes a hex. Whatever moves the colour
// previews it live (`onPreview`; on the hero the month grid follows), and it is saved when a drag ends or a key is let
// go, when the picker closes, or on Enter or leaving the field. A refused colour is never saved and never reverts
// silently: the reason says which colour was kept and offers the nearest palette colour. Esc in the field puts the
// saved colour back.
const CustomColor = ({color, name, onPick, onPreview, layout = 'inline', surface = 'base'}: TCustomColorProps) => {
  const isCustom = !isPaletteColor(color);
  // the field holds the custom colour; on a palette colour it waits empty, the colour's hex as its placeholder
  const savedText = isCustom ? color.toUpperCase() : '';
  const [text, setText] = useState(savedText);
  const [error, setError] = useState<string | null>(null);
  // the colour on the strips: kept as asked (the chroma a hue can't show is kept for the next one), so a drag across a
  // narrow stretch of gamut doesn't wash the colour out for good
  const [working, setWorking] = useState<TOklch>(() => toOklch(color));
  const workingRef = useRef(working);
  const pickerRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  const onPreviewRef = useRef(onPreview);
  useEffect(() => {
    onPreviewRef.current = onPreview;
  });
  useEffect(() => () => onPreviewRef.current(null), []);

  const setWorkingColor = (next: TOklch) => {
    workingRef.current = next;
    setWorking(next);
  };

  // the colour last saved from here, whose strips stay as they were asked rather than as the hex reads back
  const lastSavedRef = useRef<string | null>(null);

  // the colour saved changed (another calendar, a palette tile, a save from here): the field and strips follow it
  useEffect(() => {
    setText(savedText);
    setError(null);
    if (color !== lastSavedRef.current) setWorkingColor(toOklch(color));
  }, [color, savedText]);

  const reset = () => {
    setText(savedText);
    setError(null);
    setWorkingColor(toOklch(color));
    onPreview(null);
  };

  // Saving a candidate: an allowed new colour is picked; a refused one keeps the saved colour and says so ("… Kept
  // #8B5CF6."), the way a refused name says which name it kept. An unchanged colour is no pick: leaving the field for
  // the strips (or a tile) must not count as one.
  const save = (candidate: string, reason: string | null) => {
    onPreview(null);

    if (reason) {
      setError(`${reason} Kept ${color.toUpperCase()}.`);

      return;
    }

    if (candidate === color) return;

    lastSavedRef.current = candidate;
    onPick(candidate);
  };

  // --- the strips ---

  const hueChroma = Math.max(working.c, HUE_MIN_CHROMA);
  const hueSamples = useMemo(
    () =>
      Array.from({length: HUE_SAMPLES}, (_, i) =>
        sample({l: working.l, c: hueChroma, h: (i * 360) / (HUE_SAMPLES - 1)}),
      ),
    [working.l, hueChroma],
  );
  const shadeSamples = useMemo(
    () =>
      Array.from({length: SHADE_SAMPLES}, (_, i) =>
        sample({l: SHADE_MIN + ((SHADE_MAX - SHADE_MIN) * i) / (SHADE_SAMPLES - 1), c: working.c, h: working.h}),
      ),
    [working.h, working.c],
  );
  const workingHex = oklchToHex(working);
  const workingReason = getCalendarColorError(workingHex);

  const moveStrip = (next: TOklch) => {
    const hex = oklchToHex(next);
    const reason = getCalendarColorError(hex);

    setWorkingColor(next);
    setText(hex.toUpperCase());
    setError(reason);
    // a refused colour isn't shown on the page: the last allowed one stays while the reason says why
    if (!reason) onPreview(hex);
  };

  const commitStrip = () => {
    const hex = oklchToHex(workingRef.current);
    const reason = getCalendarColorError(hex);

    save(hex, reason);

    // refused: the thumbs go back to the colour that was kept
    if (reason) {
      setText(savedText);
      setWorkingColor(toOklch(color));
    }
  };

  const describe = (hex: string, reason: string | null) =>
    `${hex.toUpperCase()}${reason ? `, refused: ${reason}` : ''}`;

  // --- the field and the system picker ---

  const validateText = (value: string) => {
    // an emptied field is no colour yet, not a refused one
    if (!value.trim()) {
      setError(null);
      onPreview(null);

      return {candidate: null, reason: null};
    }

    const candidate = toCalendarColor(value.trim());
    const reason = getCalendarColorError(candidate);

    setError(reason);

    if (!reason) {
      setWorkingColor(toOklch(candidate));
      onPreview(candidate);
    }

    return {candidate, reason};
  };

  const handleTextChange = (value: string) => {
    setText(value);
    validateText(value);
  };

  const commitText = (value: string) => {
    if (!value.trim()) {
      reset();

      return;
    }

    const {candidate, reason} = validateText(value);

    if (candidate) save(candidate, reason);
  };

  // the picker's own `change` (it closed), not React's onChange, which fires while the colour is dragged
  useEffect(() => {
    const picker = pickerRef.current;
    const handle = () => picker && commitText(picker.value);

    picker?.addEventListener('change', handle);

    return () => picker?.removeEventListener('change', handle);
  });

  // a refused colour that is a real colour: the palette colour nearest to it, offered in its place
  const suggestion =
    error && HEX_PATTERN.test(text.trim()) ? findNearestColor(toCalendarColor(text.trim()), CALENDAR_PALETTE) : null;

  // the tile shows the colour on its way while it is an allowed one, else the saved custom colour, else (a palette
  // colour) the spectrum
  const tileColor = HEX_PATTERN.test(text) && !error ? text : isCustom ? color : null;
  const isInline = layout === 'inline';

  const tile = (
    <span
      className={cx(
        'relative flex size-11 shrink-0 items-center justify-center md:size-9',
        isCustom
          ? cx(
              'z-1 ring-2 ring-text ring-offset-2',
              surface === 'overlay' ? 'ring-offset-surface-overlay' : 'ring-offset-surface-base',
            )
          : 'ring-1 ring-line-strong ring-inset',
      )}
      style={{
        background: tileColor ?? CUSTOM_COLOR_GRADIENT,
        color: tileColor ? getContrastInk(tileColor) : undefined,
      }}>
      {isCustom && <CheckIcon size="size-4" aria-hidden />}
      <input
        ref={pickerRef}
        type="color"
        aria-label={`Pick a custom colour for ${name}`}
        value={HEX_PATTERN.test(text) ? text.toLowerCase() : color}
        onChange={e => handleTextChange(e.target.value.toUpperCase())}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </span>
  );

  const field = (
    <input
      type="text"
      aria-label={`Custom colour of ${name}, as hex`}
      placeholder={color.toUpperCase()}
      value={text}
      spellCheck={false}
      maxLength={7}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      onChange={e => handleTextChange(e.target.value)}
      onBlur={() => commitText(text)}
      onKeyDown={e => {
        if (e.key === 'Enter') commitText(text);
        if (e.key === 'Escape') reset();
      }}
      className={cx(
        'shrink-0 bg-transparent text-text uppercase tabular-nums transition-colors placeholder:text-text-faint focus:border-action focus-visible:outline-none! aria-invalid:border-danger',
        // inline it sits in the caption line, as small as the caption, so the block stays narrow enough to share the
        // palette's line (a 96px field beside the strips pushed it under the tiles from about 1366px down)
        isInline
          ? 'h-4 w-16 border-0 border-b border-field-line p-0 text-caption leading-4'
          : 'h-11 w-24 border border-field-line px-2.5 text-para-s md:h-9',
      )}
    />
  );

  const strips = (
    <>
      <ColorStrip
        label={`Hue, custom colour of ${name}`}
        value={working.h / 360}
        valueNow={Math.round(working.h)}
        valueMin={0}
        valueMax={360}
        valueText={`Hue ${Math.round(working.h)}°, ${describe(workingHex, workingReason)}`}
        samples={hueSamples}
        thumbColor={oklchToHex({...working, c: hueChroma})}
        step={1 / 180}
        bigStep={1 / 24}
        layout={layout}
        onChange={value => moveStrip({...workingRef.current, c: hueChroma, h: value * 360})}
        onCommit={commitStrip}
      />
      <ColorStrip
        label={`Lightness, custom colour of ${name}`}
        value={Math.min(1, Math.max(0, (working.l - SHADE_MIN) / (SHADE_MAX - SHADE_MIN)))}
        valueNow={Math.round(working.l * 100)}
        valueMin={Math.round(SHADE_MIN * 100)}
        valueMax={Math.round(SHADE_MAX * 100)}
        valueText={`Lightness ${Math.round(working.l * 100)}%, ${describe(workingHex, workingReason)}`}
        samples={shadeSamples}
        thumbColor={workingHex}
        step={1 / 100}
        bigStep={1 / 10}
        layout={layout}
        onChange={value => moveStrip({...workingRef.current, l: SHADE_MIN + value * (SHADE_MAX - SHADE_MIN)})}
        onCommit={commitStrip}
      />
    </>
  );

  return (
    // Inline (beside the palette's strip of tiles): one 36px line, the tile and the two strips stacked to its height,
    // with the caption under them as the tiles have, its hex an underlined field. Stacked (a panel's width): the tile
    // and the field on one line, the strips across the panel under them, and the caption last. The reason is as wide as
    // the block, never wider (`w-0 min-w-full`), so a refusal wraps under it instead of pushing the custom colour off
    // the palette's line Inline, the block takes the rest of the palette's line (its strips up to 160px wide) and wraps
    // under the tiles only when less than 124px is left (the tile and 80px strips)
    <div className={isInline ? 'max-w-50 min-w-31 flex-1' : 'w-full'}>
      {isInline ? (
        <>
          <div className="flex items-center gap-2">
            {tile}
            <div className="flex min-w-0 flex-1 flex-col gap-2">{strips}</div>
          </div>
          <div className="mt-2 flex h-4 items-center gap-1.5 text-caption text-text-faint">
            <span aria-hidden className="shrink-0 whitespace-nowrap">
              Custom ·
            </span>
            {field}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 [&>input]:flex-1">
            {tile}
            {field}
          </div>
          <div className="mt-4 flex flex-col gap-4">{strips}</div>
          <p aria-hidden className="mt-3 text-caption text-text-faint">
            Custom colour
          </p>
        </>
      )}

      <p
        id={errorId}
        role="status"
        className={cx('text-caption text-danger', error ? 'mt-2 flex w-0 min-w-full items-start gap-1.5' : 'sr-only')}>
        {/* the warning icon as on a refused name, so the reason never rests on colour alone */}
        {error && (
          <span className="shrink-0">
            <WarningIcon size="size-4" />
          </span>
        )}
        {error}
      </p>
      {error && suggestion && (
        <button
          type="button"
          // keeps focus in the field, so this click doesn't first read as leaving it
          onMouseDown={e => e.preventDefault()}
          onClick={() => {
            onPreview(null);
            setError(null);
            onPick(suggestion.color);
          }}
          className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 text-para-s text-text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:min-h-9">
          <span
            aria-hidden
            className="size-3.5 shrink-0 bg-(--calendar-color)"
            style={calendarColorStyle(suggestion.color)}
          />
          Use {suggestion.name} instead
        </button>
      )}
    </div>
  );
};

export default CustomColor;
