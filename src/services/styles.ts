import {cx} from '@/services/utils';

// Home's hairline secondary control (ChangeMonthControl): square corners, line-strong border, neutral hover.
// The base has no size or layout, so icon-only squares can add their own.
export const HAIRLINE_CONTROL_BASE_CLASS =
  'cursor-pointer items-center justify-center border border-line-strong text-text-muted transition-colors hover:border-text-muted hover:text-text';

// The labelled variant: Paragraph S label, 44px high on mobile, 36px from md
export const HAIRLINE_CONTROL_CLASS = `${HAIRLINE_CONTROL_BASE_CLASS} inline-flex h-11 gap-2 px-3 text-para-s max-sm:min-w-11 md:h-9`;

// Exposes a calendar's colour to Tailwind as `(--calendar-color)`
export const calendarColorStyle = (color: string | undefined): React.CSSProperties =>
  ({'--calendar-color': color}) as React.CSSProperties;

// A dimmed (filtered-out) calendar's bar: its colour hatched at 40%, in the Calendar mix and the Day board's row caps.
// Needs calendarColorStyle on the element or an ancestor.
export const DIMMED_CALENDAR_BAR_CLASS =
  'bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--calendar-color)_40%,transparent)_0_2px,transparent_2px_5px)]';

// A row cap's calendar bar: the calendar's colour, hatched when its calendar is dimmed
export const calendarBarClass = (isDimmed: boolean) => (isDimmed ? DIMMED_CALENDAR_BAR_CLASS : 'bg-(--calendar-color)');

// The solid green primary action (Add event, Create event): the only filled control on a surface
export const PRIMARY_ACTION_CLASS =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 bg-action px-3 text-para-s text-action-ink hover:brightness-110 disabled:cursor-default disabled:opacity-50 disabled:hover:brightness-100 md:h-9';

// The confirming destructive action (Delete calendar): the danger role filled, a dialog's one solid control, so it
// reads as destructive at rest
export const DANGER_ACTION_CLASS =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 bg-danger px-3 text-para-s text-surface-sunken hover:brightness-110 md:h-9';

// The green hairline action (Go to, the first-run Add to): an action label on a neutral hairline that turns green on
// hover and focus. For an action that sits beside the page's one filled control, so the surface never shows two solid
// greens. The base has no size or layout, like HAIRLINE_CONTROL_BASE_CLASS.
export const ACTION_HAIRLINE_BASE_CLASS =
  'cursor-pointer items-center border border-line-strong text-action transition-colors hover:border-action focus-visible:border-action';

// Text fields: square, sunken, one green ring on focus (the global outline is replaced, not doubled), rose when
// invalid. Paragraph M below md so iOS Safari doesn't zoom (docs/design/typography.md).
// The same ring on a wrapper that frames a text input beside other controls (Quick add, the city search): it lights
// only while the text input itself has focus, since the controls beside it ring themselves
export const TEXT_FIELD_GROUP_FOCUS_CLASS =
  'has-[input:not([type=radio]):focus]:border-action has-[input:not([type=radio]):focus]:shadow-[0_0_0_1px_var(--color-action)]';

export const TEXT_FIELD_CLASS =
  'w-full border border-field-line bg-surface-sunken px-3 py-2.5 text-para-m text-text placeholder:text-text-faint transition-colors focus:border-action focus:shadow-[0_0_0_1px_var(--color-action)] focus-visible:outline-none! aria-invalid:border-danger md:text-para-s';

// Dropdown triggers that sit among text fields (the event form, the Delete calendar dialog) read like them: value on
// the left, chevron on the right, sunken fill
export const FIELD_TRIGGER_CLASS = 'bg-surface-sunken px-3 py-2.5 text-para-m md:text-para-s [&>div]:justify-between';

// A neighbouring month's day in a month grid: a light hairline hatch over the sunken fill (the Calendar mix's 135°
// hatch for "present, outside the current scope"), so its row never reads as the shown month; the faint numeral holds
// 5.0:1 where a stripe crosses a glyph (5.4:1 on the fill). Home's Month grid and the Calendars page's grid.
export const OUTSIDE_MONTH_HATCH_CLASS =
  'bg-surface-sunken bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-line)_45%,transparent)_0_1px,transparent_1px_7px)]';

// A day of the phone month grid (Home below md, the Calendars page below lg): unruled, the numeral centred over the
// day's Event squares. On a short phone (rows near their 44px minimum) the head is tighter, so the squares stay inside
// the cell.
export const PHONE_DAY_CELL_CLASS =
  'flex min-h-11 min-w-0 flex-col items-center justify-start gap-1.5 p-0 pt-1.5 [@media(max-height:759px)]:gap-1 [@media(max-height:759px)]:pt-1';

// The phone month grid's numeral, which carries the day's weight: bold full-strength text on a day with events,
// regular muted text on an empty one (so free days recede), faint for a neighbouring month's day; today is the blue
// fill alone
export const phoneDayNumeralClass = ({
  isToday,
  isOutsideMonth,
  hasEvents,
}: {
  isToday: boolean;
  isOutsideMonth: boolean;
  hasEvents: boolean;
}) =>
  cx(
    'flex h-8 min-w-8 items-center justify-center px-1 text-h6 tabular-nums transition-colors [@media(max-height:759px)]:h-7',
    isOutsideMonth ? 'font-normal text-text-faint' : hasEvents ? 'font-bold text-text' : 'font-normal text-text-muted',
    {'bg-info text-info-ink': isToday},
  );

// Today, while it is the current state (aria-disabled): faint text over today's blue as a 2px underline. An underline
// takes no width, so the control keeps its size as the state comes and goes (a mark before the word once shifted it)
export const TODAY_CURRENT_CLASS =
  'aria-disabled:underline aria-disabled:decoration-info aria-disabled:decoration-2 aria-disabled:underline-offset-4';

// One segment of a ‹ Today › month control (Home's header, the Calendars page header and grid heading): the hairline
// group draws the outer border (so a segment is 2px short of the 44 / 36px control height), the arrows the inner
// dividers. On touch sizes its hit area reaches over the group's border, so the target is the full 44px. The focus
// ring is drawn inside so it isn't hidden under a neighbouring segment
export const MONTH_SEGMENT_CLASS =
  "relative h-10.5 min-w-10.5 cursor-pointer items-center justify-center text-text-muted transition-colors before:absolute before:inset-x-0 before:-inset-y-px before:content-[''] hover:bg-surface-raised hover:text-text focus-visible:-outline-offset-2 md:h-8.5 md:min-w-8.5 md:before:hidden";
