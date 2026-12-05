import moment from 'moment';

import {formatDate} from '@/services/dateUtils';
import {getLocalStoredValues} from '@/services/storage';
import {CalendarsNames, StorageKeys} from '@/types/types';

import eventsSlice from './events/eventsSlice';
import {TEvent, TEventsByDate, TEventsById} from './events/types';
import {toPersistedGeolocationStatus} from './location/helpers';
import locationSlice from './location/locationSlice';
import {TLocationState} from './location/types';
import {handleEventsCountChangeInMap} from './myCalendars/helpers';
import myCalendarsSlice from './myCalendars/myCalendarsSlice';
import {EventsCountChangeKind} from './myCalendars/types';
import type {RootState} from './store';
import {SliceNames} from './types';

// The per-month per-calendar event count map ({'YYYY-MM': {Work: 3, Personal: 5, ...}}) for the given events
const buildCalendarsMap = (events: TEvent[]) =>
  events.reduce(
    (map, event) =>
      handleEventsCountChangeInMap(
        map,
        formatDate(moment(event.date), 'YYYY-MM'),
        event.eventCalendar,
        EventsCountChangeKind.ADD,
      ),
    {} as Record<string, Record<CalendarsNames, number>>,
  );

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

// Reads everything the app keeps in localStorage and returns it as the store's preloaded state (for setupStore).
// Slices never read storage themselves; the app store and the tests are both built from this.
export const loadPreloadedState = (): Partial<RootState> => {
  const eventsById: TEventsById = getLocalStoredValues(StorageKeys.eventsById, {});
  const eventsByDate: TEventsByDate = getLocalStoredValues(StorageKeys.eventsByDate, {});

  return {
    [SliceNames.eventsSlice]: {...eventsSlice.getInitialState(), eventsById, eventsByDate},
    [SliceNames.myCalendarsSlice]: {
      ...myCalendarsSlice.getInitialState(),
      calendarsMap: buildCalendarsMap(Object.values(eventsById)),
    },
    [SliceNames.dayNotesSlice]: {notesByDate: getLocalStoredValues(StorageKeys.dayNotes, {})},
    [SliceNames.locationSlice]: loadLocationState(),
  };
};
