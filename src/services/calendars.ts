import {TCalendar, TCalendarId, TCalendarKey} from '@/redux/myCalendars/types';

import {NO_CALENDAR, NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from './constants';

// An event's calendar in the calendar list; undefined for a No-calendar event
export const findCalendar = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  calendarId === null ? undefined : calendars.find(calendar => calendar.id === calendarId);

// The colour an event's marks are drawn in: its calendar's, or solid ink for a No-calendar event
export const getCalendarColor = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.color ?? NO_CALENDAR_COLOR;

// The calendar's name, shown beside an event; "No calendar" for a No-calendar event
export const getCalendarName = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.name ?? NO_CALENDAR_NAME;

// A form or picker value (a calendar id, or NO_CALENDAR) as an event's calendar: null for No calendar
export const toEventCalendar = (key: TCalendarKey): TCalendarId | null => (key === NO_CALENDAR ? null : key);

// An event's calendar as a form or picker value: NO_CALENDAR for a No-calendar event
export const toCalendarKey = (calendarId: TCalendarId | null): TCalendarKey => calendarId ?? NO_CALENDAR;
