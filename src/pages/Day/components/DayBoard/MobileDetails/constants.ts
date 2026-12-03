import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

// The layer the sheet lives in on phones fills the Day page's area under the Masthead and above Quick add (the scroller
// and the strip's band below it), so the sheet stops above Quick add and the thumb-zone bar stays usable under it open
export const SHEET_LAYER_CLASS = 'z-30 md:hidden';

// Space above the open sheet. Home's sheet keeps SHEET_DEFAULT_TOP_GAP (72) plus its header below the top of the screen;
// here the layer already starts under the Masthead and Week strip, so only a small gap is left, and the backdrop covers
// just the board
export const SHEET_TOP_GAP = 16;

// What the collapsed sheet shows (px). Keep each part in step with its class in DetailsSheet/index.tsx (the Quick add
// bar's hairline separates the peek from the bar).
const PEEK_PARTS = {
  // the grab handle, `h-5` (its 44px hit area, `before:h-11`, overlaps the strip)
  handle: 20,
  // the strip of the lead block and the chips, `h-14`
  strip: 56,
};

export const SHEET_PEEK = Object.values(PEEK_PARTS).reduce((sum, part) => sum + part, 0);

// On a short day the collapsed sheet grows into the room the board leaves (useGrownPeek), but only once that room is at
// least about a block header more than SHEET_PEEK, so it never shows a sliver of a block
export const PEEK_GROW_THRESHOLD = 48;

// The grown peek stops this far short of the open sheet, so opening still visibly moves it
export const PEEK_OPEN_MARGIN = 44;

// What each detail is called in the sheet, keyed once so no component branches on the key: `label` (the block's name),
// `leadLabel` (the caption over it when it leads the strip: Coming up leads with what is "Next"), `isSlimWhenEmpty`
// (the stacked sheet shows one slim row instead of the block)
export const DETAIL_META: Record<TDetailKey, {label: string; leadLabel: string; isSlimWhenEmpty: boolean}> = {
  weather: {label: 'Weather', leadLabel: 'Weather', isSlimWhenEmpty: false},
  comingUp: {label: 'Coming up', leadLabel: 'Next', isSlimWhenEmpty: true},
  aboutThisDay: {label: 'About', leadLabel: 'About', isSlimWhenEmpty: false},
  note: {label: 'Note', leadLabel: 'Note', isSlimWhenEmpty: false},
};

// Readings that are not data (weather, dates) but state: the chips' captions and the words for an empty block. A
// loading chip draws a pulsing bar instead of a word (DetailChip), so `loading` is only its spoken reading. An empty
// Note reads "No note", as its folded drawer block does, not "Add": the strip already sits by Quick add and the +
// button, and a chip that read "Add" looked like a third way to add an event.
export const SUMMARY_TEXT = {
  none: '—',
  noUpcoming: 'None',
  holiday: 'Holiday',
  noHoliday: 'No holiday on this day',
  about: 'About',
  loading: 'Loading',
  noteAdded: 'Note',
  noteEmpty: 'No note',
};
