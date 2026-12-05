import {PayloadAction, createSlice} from '@reduxjs/toolkit';

import {addEvent, deleteEvent, editEvent} from '../events/eventsSlice';
import {SliceNames} from '../types';
import {getEventCalendarKey, handleEventsCountChangeInMap} from './helpers';
import {EventsCountChangeKind, TCalendar, TCalendarKey, TMyCalendarsState} from './types';

const reducers = {
  setCalendarsList: (state: TMyCalendarsState, action: PayloadAction<TCalendar[]>) => {
    state.calendarsList = action.payload;
  },
  toggleActiveCalendar: (state: TMyCalendarsState, action: PayloadAction<TCalendarKey>) => {
    const key = action.payload;

    state.activeCalendars = state.activeCalendars.includes(key)
      ? state.activeCalendars.filter(calendar => calendar !== key)
      : [...state.activeCalendars, key];
  },
  clearActiveCalendars: (state: TMyCalendarsState) => {
    state.activeCalendars = [];
  },
};

// The calendar list and the count map come from loadPreloadedState (redux/hydration.ts)
const initialState: TMyCalendarsState = {
  calendarsList: [],
  activeCalendars: [],
  calendarsMap: {},
};

const myCalendarsSlice = createSlice({
  name: SliceNames.myCalendarsSlice,
  initialState,
  reducers,
  extraReducers(builder) {
    builder
      .addCase(addEvent, (state, action) => {
        state.calendarsMap = handleEventsCountChangeInMap(
          state.calendarsMap,
          action.payload,
          EventsCountChangeKind.ADD,
        );
      })
      .addCase(deleteEvent, (state, action) => {
        state.calendarsMap = handleEventsCountChangeInMap(
          state.calendarsMap,
          action.payload,
          EventsCountChangeKind.DELETE,
        );
      })
      .addCase(editEvent, (state, action) => {
        const {oldEvent, newEvent} = action.payload;

        if (getEventCalendarKey(oldEvent) !== getEventCalendarKey(newEvent) || oldEvent.date !== newEvent.date) {
          state.calendarsMap = handleEventsCountChangeInMap(
            handleEventsCountChangeInMap(state.calendarsMap, newEvent, EventsCountChangeKind.ADD),
            oldEvent,
            EventsCountChangeKind.DELETE,
          );
        }
      });
  },
});

export const {toggleActiveCalendar, clearActiveCalendars, setCalendarsList} = myCalendarsSlice.actions;
export default myCalendarsSlice;
