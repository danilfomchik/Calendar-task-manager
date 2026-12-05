import {createAction} from '@reduxjs/toolkit';

import {SliceNames} from '../types';
import {TCalendarId} from './types';

// What happens to a deleted calendar's events: deleted with it, or moved to another calendar or to No calendar (null)
export type TDeletedCalendarEvents = {kind: 'delete'} | {kind: 'move'; to: TCalendarId | null};

export type TDeleteCalendarPayload = {
  id: TCalendarId;
  events: TDeletedCalendarEvents;
};

// Deletes a calendar. One action that both the calendars slice (list, count map, Calendar filter) and the events slice
// (the calendar's events) respond to, so they change together. Kept outside both slices so each can import it.
export const deleteCalendar = createAction<TDeleteCalendarPayload>(`${SliceNames.myCalendarsSlice}/deleteCalendar`);

// A move onto the deleted calendar itself would leave events pointing at a deleted id: both slices ignore it
export const isDeleteCalendarValid = ({id, events}: TDeleteCalendarPayload) =>
  events.kind === 'delete' || events.to !== id;
