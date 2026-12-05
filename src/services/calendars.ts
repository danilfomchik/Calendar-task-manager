import {TCalendar, TCalendarId} from '@/redux/myCalendars/types';

import {CALENDAR_PALETTE, NO_CALENDAR_COLOR} from './constants';

// An event's calendar in the calendar list; undefined for a No-calendar event
export const findCalendar = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  calendarId === null ? undefined : calendars.find(calendar => calendar.id === calendarId);

// The colour an event's marks are drawn in: its calendar's, or solid ink for a No-calendar event
export const getCalendarColor = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.color ?? NO_CALENDAR_COLOR;

// The calendar's name, shown beside an event; undefined for a No-calendar event
export const getCalendarName = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  findCalendar(calendars, calendarId)?.name;

const toNameKey = (name: string) => name.trim().toLowerCase();

// Why a calendar name is refused, or null when it may be used. Names can't be empty and are unique ignoring case and
// surrounding spaces; `ownId` is the calendar being renamed, which may keep (or re-case) its own name.
export const getCalendarNameError = (calendars: TCalendar[], name: string, ownId?: TCalendarId): string | null => {
  const key = toNameKey(name);

  if (!key) return 'A calendar needs a name.';

  const taken = calendars.find(calendar => calendar.id !== ownId && toNameKey(calendar.name) === key);

  return taken ? `"${taken.name}" is already a calendar.` : null;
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
