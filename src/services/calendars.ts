import {TCalendar, TCalendarId, TCalendarKey} from '@/redux/myCalendars/types';

import {getCalendarColorError, toLinear} from './colorDistance';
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

// Calendar colours are kept as lowercase hex (normalised when the list is loaded and on recolour), so they compare
// with plain equality against each other and the palette
export const toCalendarColor = (color: string) => color.toLowerCase();

// The colour a new calendar gets: the first palette colour no calendar uses yet. Once every colour is used, the
// palette starts over, so calendars keep spreading across it.
export const pickNewCalendarColor = (calendars: TCalendar[]): string => {
  const used = new Set(calendars.map(calendar => calendar.color));
  const unused = CALENDAR_PALETTE.find(({color}) => !used.has(color));

  return unused?.color ?? CALENDAR_PALETTE[calendars.length % CALENDAR_PALETTE.length].color;
};

const findPaletteColor = (color: string) => CALENDAR_PALETTE.find(entry => entry.color === toCalendarColor(color));

// Whether a colour may be a calendar's: a palette colour, or any valid colour the interface and background leave free
export const isAssignableColor = (color: string) => isPaletteColor(color) || getCalendarColorError(color) === null;

// Whether a colour is one of the twelve named palette colours
export const isPaletteColor = (color: string) => findPaletteColor(color) !== undefined;

// A palette colour's name, for labels that must not rely on colour alone
export const getPaletteColorName = (color: string) => findPaletteColor(color)?.name ?? `Custom ${color.toUpperCase()}`;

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

const getLuminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(start => toLinear(parseInt(hex.slice(start, start + 2), 16)));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const NEAR_BLACK_INK = '#0b0c0e';
const WHITE_INK = '#ffffff';

// The ink a mark drawn on a calendar colour (the swatch's caret) takes: near black or white, whichever has the higher
// contrast with the colour, so it passes 3:1 on every palette colour (light Peach and Yellow, dark Plum and Indigo)
export const getContrastInk = (color: string) => {
  const luminance = getLuminance(toCalendarColor(color));
  const againstBlack = (luminance + 0.05) / (getLuminance(NEAR_BLACK_INK) + 0.05);
  const againstWhite = (getLuminance(WHITE_INK) + 0.05) / (luminance + 0.05);

  return againstBlack >= againstWhite ? NEAR_BLACK_INK : WHITE_INK;
};
