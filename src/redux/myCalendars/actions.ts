import {createAction} from '@reduxjs/toolkit';

import {SliceNames} from '../types';
import {TCalendar, TCalendarId} from './types';

// What happens to a deleted calendar's events: deleted with it, or moved to another calendar or to No calendar (null)
export type TDeletedCalendarEvents = {kind: 'delete'} | {kind: 'move'; to: TCalendarId | null};

export type TDeleteCalendarPayload = {
  id: TCalendarId;
  events: TDeletedCalendarEvents;
};

// Deletes a calendar. One action that both the calendars slice (list, count map, Calendar filter) and the events slice
// (the calendar's events) respond to, so they change together. Kept outside both slices so each can import it.
export const deleteCalendar = createAction<TDeleteCalendarPayload>(`${SliceNames.myCalendarsSlice}/deleteCalendar`);

// A move onto the deleted calendar itself, or onto a calendar not in the list, would leave events pointing at a
// missing id. The store ignores such an action before either slice sees it (see setupStore), as the events slice
// can't see the calendar list.
export const isDeleteCalendarValid = ({id, events}: TDeleteCalendarPayload, calendarsList: TCalendar[]) =>
  events.kind === 'delete' ||
  events.to === null ||
  (events.to !== id && calendarsList.some(calendar => calendar.id === events.to));
