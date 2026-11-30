import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

// The Quick add bar's height on phones: `pt-2` + 48px input + `pb-[max(0.5rem,safe-area)]` + 1px hairline. The sheets
// stop above it so the thumb-zone bar stays usable under an open sheet.
// It also stops short of the page scroller's scrollbar (`--day-scrollbar-width`, set by the Day page), like Quick add,
// which sits inside the scroller: the two bars share one right edge and the scrollbar runs past both, uncovered.
export const SHEET_LAYER_CLASS =
  'fixed left-0 right-[var(--day-scrollbar-width,0px)] top-44 bottom-[calc(3.5625rem+max(0.5rem,env(safe-area-inset-bottom)))] z-30 md:hidden';

// Space above the open sheet. Home's sheet keeps SHEET_DEFAULT_TOP_GAP (72) plus its header below the top of the screen;
// here the layer already starts under the Masthead (64px) + Week strip (112px) = 11rem (`top-44`), so only a small gap
// is left, and the backdrop covers just the board
export const SHEET_TOP_GAP = 16;

// What the collapsed sheet shows (px). Keep each part in step with its class in DetailsSheet/index.tsx (the Quick add
// bar's hairline separates the peek from the bar).
const PEEK_PARTS = {
  // the grab handle, `h-5` (its 44px hit area, `before:h-11`, overlaps the ticker)
  handle: 20,
  // one ticker row, `h-11`
  tickerRow: 44,
};

export const SHEET_PEEK = Object.values(PEEK_PARTS).reduce((sum, part) => sum + part, 0);

// What each detail is called and what sets it apart in the sheet, keyed once so no component branches on the key:
// `label` / `shortLabel` (a quarter of a 390px row), `hasMarker` (a dot in the ticker when filled), `isSlimWhenEmpty`
// (the stacked sheet shows one slim row instead of the block)
export const DETAIL_META: Record<
  TDetailKey,
  {label: string; shortLabel: string; hasMarker: boolean; isSlimWhenEmpty: boolean}
> = {
  weather: {label: 'Weather', shortLabel: 'Weather', hasMarker: false, isSlimWhenEmpty: false},
  comingUp: {label: 'Coming up', shortLabel: 'Next', hasMarker: false, isSlimWhenEmpty: true},
  aboutThisDay: {label: 'About', shortLabel: 'About', hasMarker: true, isSlimWhenEmpty: false},
  note: {label: 'Note', shortLabel: 'Note', hasMarker: false, isSlimWhenEmpty: false},
};

// Ticker summaries that are not data (weather, counts) but state
export const SUMMARY_TEXT = {
  none: '—',
  noUpcoming: 'None',
  holiday: 'Holiday',
  plainDay: 'Plain day',
  noteAdded: 'Added',
  noteEmpty: 'Empty',
};
