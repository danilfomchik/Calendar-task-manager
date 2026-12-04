import {SHEET_DEFAULT_TOP_GAP} from '@/components/common/Sheet/constants';

// All sizes here are px at the default 16px root font size. What they measure (header, week rows, sheet header, event
// rows) is set in rem, so `useSheetPeek` scales
// them to the root size: with a raised browser font size the budget grows with the layout and the sheet does not cover
// the Month grid.

// What the collapsed sheet shows, top to bottom (px). Keep each part in step with its class in BottomSheet/index.tsx.
const PEEK_PARTS = {
  // 24px tall; its 44px hit area overlaps the date row
  handle: 24,
  // the header band: `pt-1`
  bandTop: 4,
  // numeral, with Open day and the 44px add button at its right, plus its `pb-3`
  dateRow: 47 + 12,
  // the events total, `gap-2`, the Calendar mix (or its 3px spacer on a free day)
  totalAndMix: 30 + 8 + 3,
  // the Holiday line's `mt-2` and its 32px row. Budgeted always: with AI insights off the line renders nothing and the
  // peek simply shows 40px more of the list
  holidayLine: 8 + 32,
  // the band's `pb-2` and its hairline
  bandBottom: 8 + 1,
  // the list's top padding (`py-6`, the same as its bottom)
  listTop: 24,
  // three 62px event rows in the board's frame: its strong top rule and the two hairlines between the rows
  threeRows: 1 + 3 * 62 + 2 * 1,
  // check it at 390x844: the third row should end this far above the peek's edge
  margin: 5,
};

// Visible height of the sheet when collapsed, where the screen allows it (useSheetPeek lowers it on short phones so
// the Month grid always keeps its six rows); the calendar reserves the same space. It must show three whole event
// rows, so a busy day reads as a list rather than one row. A free day's Next event row and the start of After that fit
// as well (the rest scrolls). The Day note is pinned at the foot of the sheet, so it stays out of the peek; collapsed, a small button (PeekNote)
// floats over the peek's corner instead. Cut header padding before dropping a row if the header grows.
export const SHEET_PEEK = Object.values(PEEK_PARTS).reduce((sum, part) => sum + part, 0);

// --height-home-header below md (index.css), where the Bottom sheet lives
export const HOME_HEADER_HEIGHT_MOBILE = 64;

// What the Month grid needs above the collapsed sheet on mobile (px): weekday labels 28 (py-1.5 + caption line) +
// six 44px week rows with the grid's min height (min-h-71.5 = 286). The add button is docked in the sheet's date row,
// inside the peek, so it needs no strip here.
export const MOBILE_GRID_RESERVE = 28 + 286;

// The peek never shrinks below the sheet's handle (24px), so the collapsed sheet can always be tapped or dragged open.
// Between this and SHEET_PEEK the peek takes whatever the six week rows leave: the date block and most of one event row on a
// 320x568 phone.
export const SHEET_PEEK_MIN = 24;

// Space above the expanded sheet: the shared default gap plus the mobile header, which the sheet's fixed layer also
// covers (for the backdrop), so the expanded sheet stops below the header
export const SHEET_TOP_GAP = SHEET_DEFAULT_TOP_GAP + HOME_HEADER_HEIGHT_MOBILE;

// The collapsed sheet's Day note button (PeekNote): its size and its inset from the peek's right and bottom edges (px)
export const PEEK_NOTE_SIZE = 44;
export const PEEK_NOTE_INSET = 12;
// Below this peek the button would sit over the sheet's header (a short phone shows little more than the date block);
// the Day note is still in the expanded sheet
export const PEEK_NOTE_MIN_PEEK = 160;
// How far into an opening (0 to 1) the button has faded out completely
export const PEEK_NOTE_FADE_END = 0.15;

// A downward wheel or trackpad scroll over the collapsed list beyond this many px opens the sheet (smaller deltas are
// noise)
export const WHEEL_OPEN_DELTA = 2;
