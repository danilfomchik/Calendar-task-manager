import {PayloadAction, createSlice} from '@reduxjs/toolkit';

import {deleteCalendar, restoreCalendar} from '../myCalendars/actions';
import {SliceNames} from '../types';
import {TEvent, TEventsState} from './types';

const reducers = {
  addEvent: (state: TEventsState, action: PayloadAction<TEvent>) => {
    const event = action.payload;
    const eventsByDate = state.eventsByDate;

    const updatedEventsByDate = {
      ...eventsByDate,
      [event.date]: [...(eventsByDate[event.date] || []), event.id],
    };

    state.eventsById[event.id] = event;
    state.eventsByDate = updatedEventsByDate;
  },
  editEvent: (state: TEventsState, action: PayloadAction<{oldEvent: TEvent; newEvent: TEvent}>) => {
    const {oldEvent, newEvent} = action.payload;

    // if event date has changed
    if (oldEvent.date !== newEvent.date) {
      const updatedEventsByDateObj = state.eventsByDate;

      const filteredOldDateEvents = updatedEventsByDateObj[oldEvent.date]?.filter(eId => eId !== newEvent.id);

      // remove from old date
      updatedEventsByDateObj[oldEvent.date] = filteredOldDateEvents;

      // add to new date
      updatedEventsByDateObj[newEvent.date] ??= [];
      updatedEventsByDateObj[newEvent.date]?.push(newEvent.id);

      const {[oldEvent.date]: oldDate, ...rest} = updatedEventsByDateObj;

      // if no more event by old date - remove this date from state
      const resultEventsByDateObj = oldDate?.length ? updatedEventsByDateObj : rest;

      state.eventsByDate = resultEventsByDateObj;
    }

    // update event
    state.eventsById[newEvent.id] = newEvent;
  },
  deleteEvent: (state: TEventsState, action: PayloadAction<TEvent>) => {
    const eventId = action.payload.id;
    const eventsById = state.eventsById;
    const eventToDelete = eventsById[eventId];

    if (!eventToDelete) return;

    const eventsByDate = state.eventsByDate;

    const filteredOldDateEvents = eventsByDate[eventToDelete.date]?.filter(eId => eId !== eventId);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const {[eventToDelete.id]: _, ...restEventsById} = eventsById;

    state.eventsById = restEventsById;
    state.eventsByDate[eventToDelete.date] =
      filteredOldDateEvents && filteredOldDateEvents.length > 0 ? filteredOldDateEvents : undefined;
  },
  setEventsById: (state: TEventsState, action: PayloadAction<TEventsState['eventsById']>) => {
    state.eventsById = action.payload;
  },
  setEventFormData: (state: TEventsState, action: PayloadAction<TEventsState['eventFormData']>) => {
    state.eventFormData = action.payload;
  },
};

// Saved events are loaded by loadPreloadedState (redux/hydration.ts), not here
const initialState: TEventsState = {
  eventsById: {},
  eventsByDate: {},
  eventFormData: null,
};

const eventsSlice = createSlice({
  name: SliceNames.eventsSlice,
  initialState,
  reducers,
  extraReducers(builder) {
    // A deleted calendar's events are deleted, or re-pointed to the target calendar or to No calendar.
    // An invalid deletion never reaches here (isDeleteCalendarValid, checked by the store).
    builder.addCase(deleteCalendar, (state, action) => {
      const {id, events} = action.payload;
      const calendarEvents = Object.values(state.eventsById).filter(event => event.eventCalendar === id);

      calendarEvents.forEach(event => {
        if (events.kind === 'move') {
          event.eventCalendar = events.to;

          return;
        }

        delete state.eventsById[event.id];

        const dateEvents = state.eventsByDate[event.date]?.filter(eventId => eventId !== event.id);

        if (dateEvents?.length) {
          state.eventsByDate[event.date] = dateEvents;
        } else {
          delete state.eventsByDate[event.date];
        }
      });
    });

    // Undo of a deletion: moved events are pointed back at the calendar; deleted ones are added back at their old place
    // in their date's list (in ascending order, so each lands where it was). Only events the store found still where
    // the deletion left them arrive (getApplicableRestore).
    builder.addCase(restoreCalendar, (state, action) => {
      const {calendar, events, calendarEvents} = action.payload;

      if (events.kind === 'move') {
        calendarEvents.forEach(({event}) => {
          const current = state.eventsById[event.id];

          if (current) current.eventCalendar = calendar.id;
        });

        return;
      }

      [...calendarEvents]
        .sort((a, b) => a.dateIndex - b.dateIndex)
        .forEach(({event, dateIndex}) => {
          const dateEvents = state.eventsByDate[event.date] ?? [];

          dateEvents.splice(Math.min(dateIndex, dateEvents.length), 0, event.id);
          state.eventsById[event.id] = event;
          state.eventsByDate[event.date] = dateEvents;
        });
    });
  },
});

export const {addEvent, editEvent, deleteEvent, setEventsById, setEventFormData} = eventsSlice.actions;
export default eventsSlice;
