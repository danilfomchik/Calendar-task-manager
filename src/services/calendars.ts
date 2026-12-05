import {TCalendar, TCalendarId, TCalendarKey} from '@/redux/myCalendars/types';

import {CALENDAR_PALETTE, NO_CALENDAR, NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from './constants';

// An event's calendar in the calendar list; undefined for a No-calendar event
export const findCalendar = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  calendarId === null ? undefined : calendars.find(calendar => calendar.id === calendarId);

// The colour an event's marks are drawn in: its calendar's, or solid ink for a No-calendar event
export const getCalendarColor = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.color ?? NO_CALENDAR_COLOR;

// The calendar's name, shown beside an event; "No calendar" for a No-calendar event
export const getCalendarName = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.name ?? NO_CALENDAR_NAME;

const toNameKey = (name: string) => name.trim().toLowerCase();

// Why a calendar name is refused, or null when it may be used. Names can't be empty and are unique ignoring case and
// surrounding spaces; `ownId` is the calendar being renamed, which may keep (or re-case) its own name.
export const getCalendarNameError = (calendars: TCalendar[], name: string, ownId?: TCalendarId): string | null => {
  const key = toNameKey(name);

  if (!key) return 'A calendar needs a name.';

  const taken = calendars.find(calendar => calendar.id !== ownId && toNameKey(calendar.name) === key);

  return taken ? `“${taken.name}” is already a calendar.` : null;
};

// The colour a new calendar gets: the first palette colour no calendar uses yet. Once every colour is used, the
// palette starts over, so calendars keep spreading across it.
export const pickNewCalendarColor = (calendars: TCalendar[]): string => {
  const used = new Set(calendars.map(calendar => calendar.color.toLowerCase()));
  const unused = CALENDAR_PALETTE.find(({color}) => !used.has(color));

  return unused?.color ?? CALENDAR_PALETTE[calendars.length % CALENDAR_PALETTE.length].color;
};

const findPaletteColor = (color: string) => CALENDAR_PALETTE.find(entry => entry.color === color.toLowerCase());

// Whether a colour is one a calendar may take
export const isPaletteColor = (color: string) => findPaletteColor(color) !== undefined;

// A palette colour's name, for labels that must not rely on colour alone
export const getPaletteColorName = (color: string) => findPaletteColor(color)?.name ?? color;

// A form or picker value (a calendar id, or NO_CALENDAR) as an event's calendar: null for No calendar
export const toEventCalendar = (key: TCalendarKey): TCalendarId | null => (key === NO_CALENDAR ? null : key);

// A form value as an event's calendar, but only while that calendar still exists: a value left on a calendar deleted
// meanwhile becomes No calendar (which is what the field already shows for it), so no event points at a deleted id
export const toExistingEventCalendar = (calendars: TCalendar[], key: TCalendarKey): TCalendarId | null =>
  findCalendar(calendars, toEventCalendar(key))?.id ?? null;

// An event's calendar as a form or picker value: NO_CALENDAR for a No-calendar event
export const toCalendarKey = (calendarId: TCalendarId | null): TCalendarKey => calendarId ?? NO_CALENDAR;

// A calendar dropdown's values: "No calendar" first, then the calendars in their order
export const toCalendarOptions = (calendars: TCalendar[]): TCalendarKey[] => [
  NO_CALENDAR,
  ...calendars.map(calendar => calendar.id),
];
