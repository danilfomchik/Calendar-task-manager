import {UnknownAction, combineReducers, configureStore} from '@reduxjs/toolkit';
import {useDispatch} from 'react-redux';

import {conditionsApi} from './conditions/conditionsApi';
import dateSlice from './date/dateSlice';
import {holidaysApi} from './dateHolidaysGenerator/holidaysApi';
import dayNotesSlice from './dayNotes/dayNotesSlice';
import eventsSlice from './events/eventsSlice';
import {loadPreloadedState} from './hydration';
import {listenerMiddleware} from './listenerMiddleware';
import './listenersMiddleware';
import locationSlice from './location/locationSlice';
import {deleteCalendar, getApplicableRestore, isDeleteCalendarValid, restoreCalendar} from './myCalendars/actions';
import myCalendarsSlice from './myCalendars/myCalendarsSlice';
import overflowSlice from './overflow/overflowSlice';
import sidebarSlice from './sidebar/sidebarSlice';
import {SliceNames} from './types';

const combinedReducer = combineReducers({
  [SliceNames.eventsSlice]: eventsSlice.reducer,
  [SliceNames.dateSlice]: dateSlice.reducer,
  [SliceNames.overflowSlice]: overflowSlice.reducer,
  [SliceNames.myCalendarsSlice]: myCalendarsSlice.reducer,
  [holidaysApi.reducerPath]: holidaysApi.reducer,
  [SliceNames.sidebarSlice]: sidebarSlice.reducer,
  [SliceNames.dayNotesSlice]: dayNotesSlice.reducer,
  [SliceNames.locationSlice]: locationSlice.reducer,
  [conditionsApi.reducerPath]: conditionsApi.reducer,
});

// deleteCalendar (and its undo, restoreCalendar) changes two slices, and only here can both the calendar list and the
// events be seen: an invalid deletion (see isDeleteCalendarValid) is dropped before either slice changes
const rootReducer = (state: Parameters<typeof combinedReducer>[0], action: UnknownAction): RootState => {
  const calendarsList = state?.[SliceNames.myCalendarsSlice]?.calendarsList;

  // Once the store exists every slice is in the state, so an ignored action returns it whole
  if (calendarsList && deleteCalendar.match(action) && !isDeleteCalendarValid(action.payload, calendarsList)) {
    return state as RootState;
  }

  // restoreCalendar likewise: only what still applies is restored (see getApplicableRestore), or nothing
  if (calendarsList && restoreCalendar.match(action)) {
    const applicable = getApplicableRestore(
      action.payload,
      calendarsList,
      state?.[SliceNames.eventsSlice]?.eventsById ?? {},
    );

    return applicable ? combinedReducer(state, {...action, payload: applicable}) : (state as RootState);
  }

  return combinedReducer(state, action);
};

export const setupStore = (preloadedState?: Partial<RootState>) => {
  return configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(holidaysApi.middleware, conditionsApi.middleware, listenerMiddleware.middleware),
    preloadedState,
  });
};

// The app store, hydrated from localStorage (tests build their own the same way)
const store = setupStore(loadPreloadedState());

export type AppStoreState = ReturnType<typeof store.getState>;
export type RootState = ReturnType<typeof combinedReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();

export default store;
