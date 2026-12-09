import {toCalendarColor} from '@/services/calendars';
import {DEFAULT_CALENDARS} from '@/services/constants';
import {getLocalStoredValues} from '@/services/storage';
import {StorageKeys} from '@/types/types';

import eventsSlice from './events/eventsSlice';
import {TEvent, TEventsByDate, TEventsById, TStoredEvent} from './events/types';
import {toPersistedGeolocationStatus} from './location/helpers';
import locationSlice from './location/locationSlice';
import {TLocationState} from './location/types';
import {buildCalendarsMap} from './myCalendars/helpers';
import myCalendarsSlice from './myCalendars/myCalendarsSlice';
import {TCalendar, TCalendarId} from './myCalendars/types';
import type {RootState} from './store';
import {SliceNames} from './types';

// The saved location and the user's geolocation answer; anything unreadable falls back to "not asked yet"
const loadLocationState = (): TLocationState => {
  const initialState = locationSlice.getInitialState();

  try {
    const stored = getLocalStoredValues(StorageKeys.conditionsLocation, null) as Partial<TLocationState> | null;

    return {
      ...initialState,
      location: stored?.location ?? null,
      geolocationStatus: toPersistedGeolocationStatus(stored?.geolocationStatus),
    };
  } catch {
    return initialState;
  }
};

const isCalendar = (value: unknown): value is TCalendar => {
  const calendar = value as Partial<TCalendar> | null;

  return typeof calendar?.id === 'string' && typeof calendar.name === 'string' && typeof calendar.color === 'string';
};

// The saved calendar list, as it is (even empty, so deleted defaults never come back), with colours normalised. With no
// list saved (first run, or data from before calendars were saved) the default calendars are made.
const loadCalendarsList = (): TCalendar[] => {
  const stored: unknown = getLocalStoredValues(StorageKeys.calendars, null);

  return Array.isArray(stored)
    ? stored.filter(isCalendar).map(calendar => ({...calendar, color: toCalendarColor(calendar.color)}))
    : DEFAULT_CALENDARS;
};

// A saved event in the current shape, converted in memory (docs/adr/0002): an old calendar name (Work, Personal,
// Health, Holidays) becomes the matching default calendar's id. Anything that isn't a calendar in the list, including
// an old event's own `color` (dropped), leaves a No-calendar event. Storage is rewritten only when events are next
// saved.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const toEvent = ({color: _color, eventCalendar, ...event}: TStoredEvent, calendarsList: TCalendar[]): TEvent => {
  const calendarId = DEFAULT_CALENDARS.find(calendar => calendar.name === eventCalendar)?.id ?? eventCalendar;

  return {
    ...event,
    eventCalendar: calendarsList.some(calendar => calendar.id === calendarId) ? (calendarId as TCalendarId) : null,
  };
};

const loadEventsById = (calendarsList: TCalendar[]): TEventsById => {
  const stored: Record<string, TStoredEvent> = getLocalStoredValues(StorageKeys.eventsById, {});

  return Object.fromEntries(Object.entries(stored).map(([id, event]) => [id, toEvent(event, calendarsList)]));
};

// Reads everything the app keeps in localStorage and returns it as the store's preloaded state (for setupStore).
// Slices never read storage themselves; the app store and the tests are both built from this.
export const loadPreloadedState = (): Partial<RootState> => {
  const calendarsList = loadCalendarsList();
  const eventsById = loadEventsById(calendarsList);
  const eventsByDate: TEventsByDate = getLocalStoredValues(StorageKeys.eventsByDate, {});

  return {
    [SliceNames.eventsSlice]: {...eventsSlice.getInitialState(), eventsById, eventsByDate},
    [SliceNames.myCalendarsSlice]: {
      ...myCalendarsSlice.getInitialState(),
      calendarsList,
      calendarsMap: buildCalendarsMap(Object.values(eventsById)),
    },
    [SliceNames.dayNotesSlice]: {notesByDate: getLocalStoredValues(StorageKeys.dayNotes, {})},
    [SliceNames.locationSlice]: loadLocationState(),
  };
};
