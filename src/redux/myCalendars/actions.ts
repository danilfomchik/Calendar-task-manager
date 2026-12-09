import {Dispatch, createAction} from '@reduxjs/toolkit';

import {getCalendarNameError} from '@/services/calendars';

import type {TEventsById, TEventsState} from '../events/types';
import type {RootState} from '../store';
import {SliceNames} from '../types';
import {TCalendar, TCalendarId, TDeleteCalendarPayload, TDeletedCalendar} from './types';

// Deletes a calendar. One action that both the calendars slice (list, count map, Calendar filter) and the events slice
// (the calendar's events) respond to, so they change together. Kept outside both slices so each can import it.
export const deleteCalendar = createAction<TDeleteCalendarPayload>(`${SliceNames.myCalendarsSlice}/deleteCalendar`);

// Undoes a deletion: puts the calendar back in its place (and in the Calendar filter if it was there) and its events
// back in it, moved back or re-added where they were. Both slices respond, like deleteCalendar; the store first keeps
// only what still applies (getApplicableRestore).
export const restoreCalendar = createAction<TDeletedCalendar>(`${SliceNames.myCalendarsSlice}/restoreCalendar`);

// A move onto the deleted calendar itself, or onto a calendar not in the list, would leave events pointing at a
// missing id. The store ignores such an action before either slice sees it (see setupStore), as the events slice
// can't see the calendar list.
export const isDeleteCalendarValid = ({id, events}: TDeleteCalendarPayload, calendarsList: TCalendar[]) =>
  events.kind === 'delete' ||
  events.to === null ||
  (events.to !== id && calendarsList.some(calendar => calendar.id === events.to));

// What of a restore still applies now, or null when none of it does: the calendar can't come back if its id is in the
// list again or another calendar has taken its name. Of its events, only those still where the deletion left them come
// back: a moved event still in the calendar it was moved to, a deleted one not re-added since. So events and counts
// change together however the events changed in between.
export const getApplicableRestore = (
  deleted: TDeletedCalendar,
  calendarsList: TCalendar[],
  eventsById: TEventsById,
): TDeletedCalendar | null => {
  const {calendar, events} = deleted;

  if (calendarsList.some(item => item.id === calendar.id) || getCalendarNameError(calendarsList, calendar.name)) {
    return null;
  }

  return {
    ...deleted,
    calendarEvents: deleted.calendarEvents.filter(({event}) => {
      const current = eventsById[event.id];

      return events.kind === 'move' ? current?.eventCalendar === events.to : !current;
    }),
  };
};

// The calendar's events with their places in their dates' lists, read before it is deleted
const getCalendarEvents = (
  {eventsById, eventsByDate}: Pick<TEventsState, 'eventsById' | 'eventsByDate'>,
  id: TCalendarId,
) =>
  Object.values(eventsById)
    .filter(event => event.eventCalendar === id)
    .map(event => ({event, dateIndex: Math.max(0, eventsByDate[event.date]?.indexOf(event.id) ?? 0)}));

// Deletes a calendar (deleteCalendar) and returns it as it was, for restoreCalendar; null when nothing was deleted (an
// unknown id or an invalid deletion)
export const deleteCalendarWithUndo =
  (payload: TDeleteCalendarPayload) =>
  (dispatch: Dispatch, getState: () => RootState): TDeletedCalendar | null => {
    const state = getState();
    const {calendarsList, activeCalendars} = state[SliceNames.myCalendarsSlice];
    const index = calendarsList.findIndex(calendar => calendar.id === payload.id);

    if (index === -1 || !isDeleteCalendarValid(payload, calendarsList)) return null;

    const deleted: TDeletedCalendar = {
      calendar: calendarsList[index],
      index,
      wasActive: activeCalendars.includes(payload.id),
      events: payload.events,
      calendarEvents: getCalendarEvents(state[SliceNames.eventsSlice], payload.id),
    };

    dispatch(deleteCalendar(payload));

    return deleted;
  };
