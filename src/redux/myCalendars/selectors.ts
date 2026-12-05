import {createSelector} from '@reduxjs/toolkit';

import {NO_CALENDAR} from '@/services/constants';

import {selectEventsById} from '../events/selectors';
import {RootState} from '../store';
import {getEventCalendarKey} from './helpers';
import {TCalendarId, TCalendarKey} from './types';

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

// The default-calendar rule shared by Quick add and the full event form: the single Active calendar when exactly one
// is chosen, otherwise No calendar (null), also when the only Active entry is "No calendar"
export const selectNewEventCalendar = (state: RootState): TCalendarId | null => {
  const activeCalendars = selectActiveCalendars(state);
  const [onlyActive] = activeCalendars;

  if (activeCalendars.length !== 1 || onlyActive === NO_CALENDAR) {
    return null;
  }

  return selectCalendarsList(state).some(calendar => calendar.id === onlyActive) ? onlyActive : null;
};
