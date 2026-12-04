import {uid} from 'uid';

import {TEvent} from '@/redux/events/types';

import {CalendarsNames} from '../types/types';

type EventAttribs = {
  title: string;
  description?: string;
  date: string;
  eventCalendar: CalendarsNames;
};

type TEditEventAttribs = {
  event: TEvent | undefined;
  updatedEvent: EventAttribs;
};

export const createEventObj = ({title, description, date, eventCalendar}: EventAttribs) => {
  const newEvent = {
    id: uid(),
    title: title.trim(),
    description: description?.trim(),
    date,
    eventCalendar,
  };

  return newEvent;
};

export const editEventObj = ({event, updatedEvent}: TEditEventAttribs) => {
  const editedEvent = {
    id: event?.id || '',
    title: updatedEvent.title.trim(),
    description: updatedEvent.description?.trim(),
    date: updatedEvent.date,
    eventCalendar: updatedEvent.eventCalendar,
  };

  return editedEvent;
};

// The "Calendar · detail" line under an event's title in a row. An event saved before calendars existed has no
// calendar name, and the detail (a description, a relative day) may be empty: either is left out with its separator.
export const formatEventCaption = (calendar: TEvent['eventCalendar'] | undefined, detail?: string | null) =>
  [calendar, detail].filter(Boolean).join(' · ');

// An event row's place in the day's stored order, from 1, once the day holds two or more events; null on a one-event
// day, where a lone "1" would only repeat the "1 event" total
export const getEventPosition = (index: number, eventsCount: number) => (eventsCount > 1 ? index + 1 : null);
