import {FormActionType} from '@/types/eventFormTypes';

import type {TCalendarId} from '../myCalendars/types';

export type TId = string;

export type TEvent = {
  id: TId;
  title: string;
  description?: string;
  date: string;
  // The calendar's id; null for a No-calendar event
  eventCalendar: TCalendarId | null;
};

// An event as it may come back from localStorage, before loadPreloadedState converts it: `eventCalendar` may be an old
// calendar name, and events saved before calendars existed carry their own `color` (a random hex) instead.
export type TStoredEvent = Omit<TEvent, 'eventCalendar'> & {
  eventCalendar?: unknown;
  color?: unknown;
};

export type TEventsById = {
  [key: string]: TEvent;
};

export type TEventsByDate = {
  [key: string]: string[] | undefined;
};

export type TEventsState = {
  eventsById: TEventsById;
  eventsByDate: TEventsByDate;
  eventFormData: {
    actionType: FormActionType;
    event?: TEvent;
    date?: string;
  } | null;
};
