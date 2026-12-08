import {KeyboardEvent, PointerEvent, useRef} from 'react';

import {cx} from '@/services/utils';

import {TColorStripProps, TStripSample} from './types';

// The keys that move the thumb, and by how much (in steps; `big` is Page Up / Down's size)
const KEY_STEPS: Record<string, {by: number; isBig?: boolean} | {to: number}> = {
  ArrowRight: {by: 1},
  ArrowUp: {by: 1},
  ArrowLeft: {by: -1},
  ArrowDown: {by: -1},
  PageUp: {by: 1, isBig: true},
  PageDown: {by: -1, isBig: true},
  Home: {to: 0},
  End: {to: 1},
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// The refused stretches of a strip as [start, end] shares of its width: each refused sample covers half the gap to its
// neighbours on either side
const refusedRuns = (samples: TStripSample[]) => {
  const runs: [number, number][] = [];
  const half = 0.5 / (samples.length - 1);

  samples.forEach(({isAllowed}, i) => {
    if (isAllowed) return;

    const start = clamp01(i / (samples.length - 1) - half);
    const end = clamp01(i / (samples.length - 1) + half);
    const last = runs[runs.length - 1];

    if (last && last[1] >= start - 1e-9) last[1] = end;
    else runs.push([start, end]);
  });

  return runs;
};

// One axis of the custom colour (its hue, or its lightness) as a ribbon of the colours it passes through, with a thumb
// on the current one. The stretches a calendar can't take (too close to an interface colour, too dark, too light) are
// hatched, so what will be refused is visible before it is tried. A slider: a press or drag anywhere on the ribbon
// moves the thumb there, the arrow keys step it (Shift or Page Up / Down by more), Home and End go to its ends. The
// colour previews as it moves and is saved when the drag ends or the key is let go.
const ColorStrip = ({
  label,
  value,
  valueNow,
  valueMin,
  valueMax,
  valueText,
  samples,
  thumbColor,
  step,
  bigStep,
  layout,
  onChange,
  onCommit,
}: TColorStripProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const gradient = `linear-gradient(to right, ${samples
    .map(({color}, i) => `${color} ${((i / (samples.length - 1)) * 100).toFixed(2)}%`)
    .join(', ')})`;

  const moveToPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect?.width) return;

    onChange(clamp01((clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;

    // no text selection, and focus on the thumb so the keys carry on from where the press left it
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    // (no focus ring for a press: it is there for the keys)
    thumbRef.current?.focus({preventScroll: true, focusVisible: false} as FocusOptions);
    moveToPointer(e.clientX);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) moveToPointer(e.clientX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;

    e.currentTarget.releasePointerCapture(e.pointerId);
    onCommit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = KEY_STEPS[e.key];
    if (!move) return;

    e.preventDefault();
    onChange('to' in move ? move.to : clamp01(value + move.by * (move.isBig || e.shiftKey ? bigStep : step)));
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLDivElement>) => {
    if (KEY_STEPS[e.key]) onCommit();
  };

  const isInline = layout === 'inline';

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      // the hit area reaches past the ribbon (to 22px, 40px stacked), without taking room
      className={cx(
        "relative w-full cursor-pointer touch-none select-none before:absolute before:inset-x-0 before:content-['']",
        isInline ? 'h-3.5 before:-inset-y-1' : 'h-6 before:-inset-y-2',
      )}>
      <span aria-hidden className="absolute inset-0" style={{background: gradient}} />
      {refusedRuns(samples).map(([start, end]) => (
        // struck through in the page's own dark, so a refused stretch reads as off limits, not as one more colour
        <span
          key={start}
          aria-hidden
          className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,var(--color-surface-base)_0_2px,transparent_2px_6px)]"
          style={{left: `${start * 100}%`, width: `${(end - start) * 100}%`}}
        />
      ))}
      <div
        ref={thumbRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={valueMin}
        aria-valuemax={valueMax}
        aria-valuenow={valueNow}
        aria-valuetext={valueText}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        style={{left: `${value * 100}%`, backgroundColor: thumbColor}}
        // the thumb stands a little over the ribbon, in ink with a dark keyline, so it reads on light and dark
        // stretches
        className={cx(
          'absolute -inset-y-1 -translate-x-1/2 border-2 border-text shadow-[0_0_0_1px_var(--color-surface-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action',
          isInline ? 'w-2' : 'w-3',
        )}
      />
    </div>
  );
};

export default ColorStrip;
