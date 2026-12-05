import {NO_CALENDAR} from '@/services/constants';

import {RootState} from '../store';
import {TCalendarId} from './types';

export const selectActiveCalendars = (state: RootState) => state.myCalendarsData.activeCalendars;
// The user's calendars, in their order
export const selectCalendarsList = (state: RootState) => state.myCalendarsData.calendarsList;
export const selectCalendarsMap = (state: RootState) => state.myCalendarsData.calendarsMap;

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
