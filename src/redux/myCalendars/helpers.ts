import moment from 'moment';

import {NO_CALENDAR, NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from '@/services/constants';
import {formatDate} from '@/services/dateUtils';

import {TEvent} from '../events/types';
import {
  EventsCountChangeKind,
  TCalendar,
  TCalendarEventsCount,
  TCalendarKey,
  TMonthCalendarCounts,
  TMyCalendarsState,
} from './types';

// The key an event is counted and filtered under: its calendar id, or NO_CALENDAR for a No-calendar event
export const getEventCalendarKey = (event: Pick<TEvent, 'eventCalendar'>): TCalendarKey =>
  event.eventCalendar ?? NO_CALENDAR;

// Counts one event in, or out of, the per-month per-calendar count map. Keys and months left without events are
// dropped, so the map holds only what has events.
export const handleEventsCountChangeInMap = (
  calendarsMap: TMyCalendarsState['calendarsMap'],
  event: Pick<TEvent, 'date' | 'eventCalendar'>,
  kind: EventsCountChangeKind,
): TMyCalendarsState['calendarsMap'] => {
  const yearMonthKey = formatDate(moment(event.date), 'YYYY-MM');
  const calendarKey = getEventCalendarKey(event);
  const monthCounts: TMonthCalendarCounts = {...calendarsMap[yearMonthKey]};
  const count = (monthCounts[calendarKey] ?? 0) + (kind === EventsCountChangeKind.ADD ? 1 : -1);

  if (count > 0) {
    monthCounts[calendarKey] = count;
  } else {
    delete monthCounts[calendarKey];
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const {[yearMonthKey]: _, ...otherMonths} = calendarsMap;

  return Object.keys(monthCounts).length > 0 ? {...otherMonths, [yearMonthKey]: monthCounts} : otherMonths;
};

// A calendar's counts taken out of every month of the count map, and added to another key's when one is given (its
// events moved there); months left without events are dropped
export const moveCalendarCountsInMap = (
  calendarsMap: TMyCalendarsState['calendarsMap'],
  fromKey: TCalendarKey,
  toKey: TCalendarKey | null,
): TMyCalendarsState['calendarsMap'] =>
  Object.entries(calendarsMap).reduce<TMyCalendarsState['calendarsMap']>((map, [month, monthCounts]) => {
    const {[fromKey]: moved = 0, ...rest} = monthCounts;
    const counts: TMonthCalendarCounts = toKey && moved > 0 ? {...rest, [toKey]: (rest[toKey] ?? 0) + moved} : rest;

    if (Object.keys(counts).length > 0) {
      map[month] = counts;
    }

    return map;
  }, {});

// The count map for the given events
export const buildCalendarsMap = (events: TEvent[]) =>
  events.reduce<TMyCalendarsState['calendarsMap']>(
    (map, event) => handleEventsCountChangeInMap(map, event, EventsCountChangeKind.ADD),
    {},
  );

// a calendar (or No calendar) is dimmed only when a non-empty calendar filter excludes it
export const isCalendarDimmed = (activeCalendars: TCalendarKey[], calendarKey: TCalendarKey) =>
  activeCalendars.length > 0 && !activeCalendars.includes(calendarKey);

// an event is dimmed when its calendar, or No calendar for a No-calendar event, is dimmed
export const isEventDimmed = (activeCalendars: TCalendarKey[], event: Pick<TEvent, 'eventCalendar'>) =>
  isCalendarDimmed(activeCalendars, getEventCalendarKey(event));

// A day's events counted per calendar, in the calendars' own order, with No-calendar events always last in their own
// entry (ink colour); calendars without events are left out
export const countEventsByCalendar = (events: TEvent[] | undefined, calendars: TCalendar[]): TCalendarEventsCount[] =>
  [
    ...calendars.map(({id, name, color}) => ({
      id,
      name,
      color,
      count: events?.filter(event => event.eventCalendar === id).length ?? 0,
    })),
    {
      id: NO_CALENDAR,
      name: NO_CALENDAR_NAME,
      color: NO_CALENDAR_COLOR,
      count: events?.filter(event => event.eventCalendar === null).length ?? 0,
    },
  ].filter(calendar => calendar.count > 0);
