import type {NO_CALENDAR} from '@/services/constants';

import type {TEvent} from '../events/types';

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

// Events per calendar key, read from the count map or counted from the events; a key with no events may be missing
export type TEventCounts = Partial<Record<TCalendarKey, number>>;

// The count map: 'YYYY-MM' → that month's counts; only months with events are present
export type TCalendarsMap = Record<string, TMonthCalendarCounts>;

export type TMyCalendarsState = {
  calendarsList: TCalendar[];
  activeCalendars: TCalendarKey[];
  calendarsMap: TCalendarsMap;
};

// What happens to a deleted calendar's events: deleted with it, or moved to another calendar or to No calendar (null)
export type TDeletedCalendarEvents = {kind: 'delete'} | {kind: 'move'; to: TCalendarId | null};

export type TDeleteCalendarPayload = {
  id: TCalendarId;
  events: TDeletedCalendarEvents;
};

// One of a deleted calendar's events as it was, with its place in its date's list (eventsByDate), so a deleted event
// goes back where it was
export type TDeletedCalendarEvent = {
  event: TEvent;
  dateIndex: number;
};

// A deleted calendar as it was just before deletion, kept by the page for Undo (restoreCalendar): the calendar, its
// place in the list, whether it was in the Calendar filter, what was done with its events and those events
export type TDeletedCalendar = {
  calendar: TCalendar;
  index: number;
  wasActive: boolean;
  events: TDeletedCalendarEvents;
  calendarEvents: TDeletedCalendarEvent[];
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
