// A Calendars page row's line: 56px on phones, 48px from md (the height of every row in the list)
export const CALENDAR_ROW_LINE_CLASS = 'flex min-h-14 items-center gap-2 pr-3 md:min-h-12';

// The indent of a row without a reorder handle (New calendar, No calendar), so its dot (or plus) lines up with the
// calendars' dots
export const NO_HANDLE_INDENT_CLASS = 'pl-13 md:pl-9';

// The 44px (40px from md) square a row's colour block sits in: the swatch, and the dot of a row without one
export const DOT_SLOT_CLASS = 'flex size-11 shrink-0 items-center justify-center md:size-10';

// The list in the Calendars sheet: a gap under the sheet's header, and the rows' hairlines inset to start at the dot
// column (the handle's 44px, 28px from md, and the 8px before the dot) instead of running edge to edge
export const SHEET_LIST_CLASS =
  'pt-3 [&>li]:relative [&>li]:border-b-0 [&>li]:after:pointer-events-none [&>li]:after:absolute [&>li]:after:right-0 [&>li]:after:bottom-0 [&>li]:after:left-13 [&>li]:after:h-px [&>li]:after:bg-line [&>li]:after:content-[""] md:[&>li]:after:left-9';

// A name refusal under a row, indented to start under the name
export const ROW_REFUSAL_INDENT_CLASS = 'pl-28 md:pl-23';

// The page's sticky head from lg (the status line): its height, the offset the compact bar docks at,
// and how far the hero must pass before it counts as scrolled away. Below lg there is neither: the head takes no room
// and the page header is pinned instead, with the name docked in it. Keep the px value in step with the classes.
export const STICKY_HEAD_HEIGHT_CLASS = 'lg:h-13';
export const STICKY_HEAD_OFFSET_CLASS = 'top-13 z-30';
export const STICKY_HEAD_PX = 52;

// Marks the controls that pick a calendar for the hero (a list row's button), valued with its id, so focus can go to
// the restored or new calendar: its row beside the hero from lg; below lg the row is in the closed (inert) Calendars
// sheet, so focus goes to the page's heading instead
export const CALENDAR_PICK_ATTRIBUTE = 'data-calendar-pick';

// Marks the page's New calendar button (beside the list's heading from lg, in the Calendars sheet's header below), so
// focus can go back to it once the name field closes
export const NEW_CALENDAR_TRIGGER_ATTRIBUTE = 'data-new-calendar-trigger';

// Marks a row's reorder grip, so a sheet the list sits in leaves presses on it alone
export const REORDER_HANDLE_ATTRIBUTE = 'data-reorder-handle';

// Below lg, the page left showing between the collapsed Calendars sheet and the Undo toast above it (px); the sheet
// itself meets the month grid (useSheetRoom)
export const SHEET_PEEK_GAP = 12;
