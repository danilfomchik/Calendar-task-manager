import {TCalendar, TCalendarId} from '@/redux/myCalendars/types';

import {NO_CALENDAR_COLOR} from './constants';

// An event's calendar in the calendar list; undefined for a No-calendar event
export const findCalendar = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  calendarId === null ? undefined : calendars.find(calendar => calendar.id === calendarId);

// The colour an event's marks are drawn in: its calendar's, or solid ink for a No-calendar event
export const getCalendarColor = (calendars: TCalendar[], calendarId: TCalendarId | null): string =>
  findCalendar(calendars, calendarId)?.color ?? NO_CALENDAR_COLOR;

// The calendar's name, shown beside an event; undefined for a No-calendar event
export const getCalendarName = (calendars: TCalendar[], calendarId: TCalendarId | null) =>
  findCalendar(calendars, calendarId)?.name;
