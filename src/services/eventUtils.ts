import {uid} from 'uid';

import {TEvent} from '@/redux/events/types';

type EventAttribs = {
  title: string;
  description?: string;
  date: string;
  eventCalendar: TEvent['eventCalendar'];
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

// The "Calendar · detail" line under an event's title in a row ("No calendar" for a No-calendar event). The detail (a
// description, a relative day) may be empty: it is left out with its separator.
export const formatEventCaption = (calendarName: string, detail?: string | null) =>
  [calendarName, detail].filter(Boolean).join(' · ');

// An event row's place in the day's stored order, from 1, once the day holds two or more events; null on a one-event
// day, where a lone "1" would only repeat the "1 event" total
export const getEventPosition = (index: number, eventsCount: number) => (eventsCount > 1 ? index + 1 : null);
