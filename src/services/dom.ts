import {KeyboardEvent, SyntheticEvent} from 'react';

// For handlers that only keep an event from reaching ancestors (a draggable sheet, a clickable row)
export const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();

// React 18's typings lack `inert`; an empty string sets the attribute, omitting it removes it
export const inertProps = (isInert: boolean) => (isInert ? ({inert: ''} as Record<string, string>) : {});

// True for a text field or editable element, where single-key shortcuts and Escape belong to the field
export const isTypingTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;

  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
};

// The root font size in px: 16 by default, larger when the user raises the browser's default font size. Sizes set in
// rem scale with it, so JS layout maths that mirrors them (chip capacity, the Bottom sheet's peek) converts through it
export const remToPx = (rem: number) => rem * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);

const CONTROL_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// Focuses the first control inside `root` that Tab could reach (not disabled, not inert), without scrolling to it.
// For handing focus on when the control that had it is removed with nothing in its place.
export const focusFirstControl = (root: Element | null | undefined) => {
  const control = Array.from(root?.querySelectorAll<HTMLElement>(CONTROL_SELECTOR) ?? []).find(
    element => !element.matches(':disabled') && !element.closest('[inert]'),
  );

  control?.focus({preventScroll: true});
};

// Listbox arrow keys: moves focus `step` options on from the focused one within its listbox, wrapping at the ends.
// For option buttons that keep real focus (the palette, Quick add's calendar picker), not aria-activedescendant.
const focusSiblingOption = (option: HTMLElement, step: number) => {
  const options = Array.from(option.closest('[role=listbox]')?.querySelectorAll<HTMLElement>('[role=option]') ?? []);

  options[(options.indexOf(option) + step + options.length) % options.length]?.focus();
};

// How a listbox's options are laid out: one column, or a grid read in rows
export type TListboxLayout = 'vertical' | 'grid';

// The arrow keys each listbox layout moves by: Up/Down for a column, all four for a grid read in rows (the palette)
const LISTBOX_STEPS: Record<TListboxLayout, Partial<Record<string, number>>> = {
  vertical: {ArrowDown: 1, ArrowUp: -1},
  grid: {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1},
};

// An option's keydown handler: an arrow key moves focus to the next or previous option (focusSiblingOption)
export const handleListboxArrowKeys = (e: KeyboardEvent<HTMLElement>, layout: TListboxLayout) => {
  const step = LISTBOX_STEPS[layout][e.key];
  if (!step) return;

  e.preventDefault();
  focusSiblingOption(e.currentTarget, step);
};

// How a scroll the page makes itself (to the hero, to the top after a delete) moves: instantly under reduced motion,
// else smoothly
export const getScrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
