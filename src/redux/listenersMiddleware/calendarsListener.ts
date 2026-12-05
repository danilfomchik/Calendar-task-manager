import {StorageKeys} from '@/types/types';

import {startAppListening} from '../listenerMiddleware';
import {selectCalendarsList} from '../myCalendars/selectors';

// Saves the calendar list whenever it changes, whichever action changed it. Not written at load: with no saved list
// hydration makes the default calendars again, with the same ids.
startAppListening({
  predicate: (_, currentState, previousState) =>
    selectCalendarsList(currentState) !== selectCalendarsList(previousState),
  effect: (_, listenerApi) => {
    localStorage.setItem(StorageKeys.calendars, JSON.stringify(selectCalendarsList(listenerApi.getState())));
  },
});
