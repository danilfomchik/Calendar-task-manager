// The event row's frame and parts. Shared by the Event row and its framed list (the Agenda panel, the Bottom sheet and
// the Day board), the Day board's free day (its empty slot and Next event row, so they read as the same list) and the
// Day page skeleton in the layout, which outlines the same rows. Kept in services so neither Home nor the skeleton
// (outside the lazy Day chunk) reaches into page internals.

// the framed list: a strong rule above and below, hairlines between the rows
export const EVENT_ROW_FRAME_CLASS = 'border-y border-line-strong';

// one item of a framed list: the hairline between it and the one above
export const EVENT_ROW_ITEM_CLASS = 'border-line not-first:border-t';

// 62px rows on desktop and phone
export const EVENT_ROW_CLASS = 'flex min-h-15.5 w-full items-stretch';

// a row that is a control (the Event row's button, the Next event's link): the group its cap and text react to on hover,
// and a focus ring drawn inside the row so the list's hairlines do not cut it
export const EVENT_ROW_CONTROL_CLASS = 'group transition-colors focus-visible:-outline-offset-2';

// the sunken cap at the left, like the Week strip's end caps, holding a figure or date over the calendar bar
export const EVENT_ROW_CAP_CLASS =
  'flex w-12 shrink-0 flex-col border-r border-line bg-surface-sunken px-2.5 pb-3 md:w-16 md:px-3';

// the cap's stack: its figure or date at the top, the bar on its floor; each row sets its own gap and top padding
export const EVENT_ROW_CAP_STACK_CLASS = 'items-end justify-between transition-colors';

// the calendar bar on the cap's floor: a Calendar mix segment, the same 3px
export const EVENT_ROW_BAR_CLASS = 'h-0.75 w-full';

// the title over its caption line
export const EVENT_ROW_BODY_CLASS = 'flex min-w-0 flex-1 flex-col justify-center gap-0.5 py-2.5 pl-3 md:pl-4';
