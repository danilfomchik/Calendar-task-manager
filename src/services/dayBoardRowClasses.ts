// The events board's frame and row parts. Shared by the Day board (the event rows, the free day's empty slot and its
// Next event row, so the three read as one list) and the Day page skeleton in the layout, which outlines the same rows.
// Kept outside the Day page so the skeleton (outside the lazy Day chunk) does not reach into page internals.

// the events board's frame: a strong rule above and below, hairlines between the rows
export const BOARD_FRAME_CLASS = 'border-y border-line-strong';

// one item of a framed list: the hairline between it and the one above
export const BOARD_ITEM_CLASS = 'border-line not-first:border-t';

// 62px rows on desktop and phone
export const BOARD_ROW_CLASS = 'flex min-h-15.5 w-full items-stretch';

// the sunken cap at the left, like the Week strip's end caps, holding a figure or date over the calendar bar
export const BOARD_CAP_CLASS =
  'flex w-12 shrink-0 flex-col border-r border-line bg-surface-sunken px-2.5 pb-3 md:w-16 md:px-3';

// the calendar bar on the cap's floor: a Calendar mix segment, the same 3px
export const BOARD_BAR_CLASS = 'h-0.75 w-full';

// the title over its caption line
export const BOARD_BODY_CLASS = 'flex min-w-0 flex-1 flex-col justify-center gap-0.5 py-2.5 pl-3 md:pl-4';
