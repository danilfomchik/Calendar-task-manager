import {createSelector} from '@reduxjs/toolkit';

import {selectEventsById} from '../events/selectors';
import {RootState} from '../store';
import {getEventCalendarKey} from './helpers';
import {TCalendarKey} from './types';

export const selectActiveCalendars = (state: RootState) => state.myCalendarsData.activeCalendars;
// The user's calendars, in their order
export const selectCalendarsList = (state: RootState) => state.myCalendarsData.calendarsList;
export const selectCalendarsMap = (state: RootState) => state.myCalendarsData.calendarsMap;

// Every event counted per calendar key across all dates (the Calendars page and the delete confirmation); keys with
// no events are left out. Computed from the events, not kept as state.
export const selectAllTimeEventCounts = createSelector([selectEventsById], eventsById =>
  Object.values(eventsById).reduce<Partial<Record<TCalendarKey, number>>>((counts, event) => {
    const key = getEventCalendarKey(event);
    counts[key] = (counts[key] ?? 0) + 1;

    return counts;
  }, {}),
);
