import type {NO_CALENDAR} from '@/services/constants';

// A calendar's fixed id: it never changes, so events keep pointing to their calendar through renames (docs/adr/0002)
export type TCalendarId = string;

// A calendar; its position is its place in the calendar list
export type TCalendar = {
  id: TCalendarId;
  name: string;
  color: string;
};

// A calendar id, or NO_CALENDAR for No-calendar events: the keys of the Calendar filter and of the count map
export type TCalendarKey = TCalendarId | typeof NO_CALENDAR;

// One month's events per calendar key; only keys with events are present
export type TMonthCalendarCounts = Record<TCalendarKey, number>;

// The count map: 'YYYY-MM' → that month's counts; only months with events are present
export type TCalendarsMap = Record<string, TMonthCalendarCounts>;

export type TMyCalendarsState = {
  calendarsList: TCalendar[];
  activeCalendars: TCalendarKey[];
  calendarsMap: TCalendarsMap;
};

export enum EventsCountChangeKind {
  ADD = 'add',
  DELETE = 'delete',
}

// A calendar's events counted, or No-calendar events' (id NO_CALENDAR)
export type TCalendarEventsCount = {
  id: TCalendarKey;
  name: string;
  color: string;
  count: number;
};
