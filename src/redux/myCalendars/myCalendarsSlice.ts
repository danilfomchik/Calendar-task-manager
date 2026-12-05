import {PayloadAction, createSlice} from '@reduxjs/toolkit';
import {uid} from 'uid';

import {getCalendarNameError, isPaletteColor, pickNewCalendarColor} from '@/services/calendars';

import {addEvent, deleteEvent, editEvent} from '../events/eventsSlice';
import {SliceNames} from '../types';
import {deleteCalendar} from './actions';
import {getEventCalendarKey, handleEventsCountChangeInMap, moveCalendarCountsInMap} from './helpers';
import {EventsCountChangeKind, TCalendar, TCalendarId, TCalendarKey, TMyCalendarsState} from './types';

const reducers = {
  setCalendarsList: (state: TMyCalendarsState, action: PayloadAction<TCalendar[]>) => {
    state.calendarsList = action.payload;
  },
  // Adds a calendar at the end of the list in the first unused palette colour. The id is made when the action is
  // created, so a caller can select the new calendar from the returned action. A name refused by getCalendarNameError
  // changes nothing: check it first to tell the user why.
  createCalendar: {
    reducer: (state: TMyCalendarsState, action: PayloadAction<{id: TCalendarId; name: string}>) => {
      const {id, name} = action.payload;

      if (getCalendarNameError(state.calendarsList, name)) return;

      state.calendarsList.push({id, name: name.trim(), color: pickNewCalendarColor(state.calendarsList)});
    },
    prepare: (name: string) => ({payload: {id: uid(), name}}),
  },
  // Renames a calendar in place; its events point to its id, so they stay in it. A refused name changes nothing.
  renameCalendar: (state: TMyCalendarsState, action: PayloadAction<{id: TCalendarId; name: string}>) => {
    const {id, name} = action.payload;
    const calendar = state.calendarsList.find(item => item.id === id);

    if (!calendar || getCalendarNameError(state.calendarsList, name, id)) return;

    calendar.name = name.trim();
  },
  // Gives a calendar another palette colour (shared colours are allowed); a colour outside the palette changes nothing
  recolourCalendar: (state: TMyCalendarsState, action: PayloadAction<{id: TCalendarId; color: string}>) => {
    const {id, color} = action.payload;
    const calendar = state.calendarsList.find(item => item.id === id);

    if (!calendar || !isPaletteColor(color)) return;

    calendar.color = color;
  },
  // Moves a calendar to another place in the user's order (drag, or one step up/down from the keyboard). A place
  // outside the list, or an unknown id, changes nothing.
  moveCalendar: (state: TMyCalendarsState, action: PayloadAction<{id: TCalendarId; toIndex: number}>) => {
    const {id, toIndex} = action.payload;
    const fromIndex = state.calendarsList.findIndex(item => item.id === id);

    if (fromIndex === -1 || toIndex < 0 || toIndex >= state.calendarsList.length || toIndex === fromIndex) return;

    const [calendar] = state.calendarsList.splice(fromIndex, 1);
    state.calendarsList.splice(toIndex, 0, calendar);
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
      // The calendar leaves the list and the Calendar filter; its counts are dropped or added to the move target's.
      // An invalid deletion never reaches here (isDeleteCalendarValid, checked by the store).
      .addCase(deleteCalendar, (state, action) => {
        const {id, events} = action.payload;

        state.calendarsList = state.calendarsList.filter(calendar => calendar.id !== id);
        state.activeCalendars = state.activeCalendars.filter(key => key !== id);
        state.calendarsMap = moveCalendarCountsInMap(
          state.calendarsMap,
          id,
          events.kind === 'move' ? getEventCalendarKey({eventCalendar: events.to}) : null,
        );
      })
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

export {deleteCalendar};
export const {
  toggleActiveCalendar,
  clearActiveCalendars,
  setCalendarsList,
  createCalendar,
  renameCalendar,
  recolourCalendar,
  moveCalendar,
} = myCalendarsSlice.actions;
export default myCalendarsSlice;
