import {describe, expect, it} from 'vitest';

import {NO_CALENDAR} from '@/services/constants';
import {buildStoreFromStorage, readStorage} from '@/test/storeFromStorage';
import {StorageKeys} from '@/types/types';

import {addEvent, deleteEvent, editEvent} from './events/eventsSlice';
import {selectAllEventsByDate, selectEventsById} from './events/selectors';
import {deleteCalendarWithUndo, restoreCalendar} from './myCalendars/actions';
import {createCalendar, toggleActiveCalendar} from './myCalendars/myCalendarsSlice';
import {selectActiveCalendars, selectCalendarsList, selectCalendarsMap} from './myCalendars/selectors';
import {RootState} from './store';

const work = {id: 'default-work', name: 'Work', color: '#8b5cf6'};
const garden = {id: 'a1b2c3', name: 'Garden', color: '#e046e8'};
const reading = {id: 'r3d1ng', name: 'Reading', color: '#a16207'};

const meeting = {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: work.id};
const review = {id: 'e2', title: 'Review', date: '2026-04-02', eventCalendar: work.id};
const planting = {id: 'e3', title: 'Planting', date: '2026-03-10', eventCalendar: garden.id};
const loose = {id: 'e4', title: 'Loose', date: '2026-04-02', eventCalendar: null};
const standup = {id: 'e5', title: 'Standup', date: '2026-03-10', eventCalendar: work.id};

// Work sits in the middle of the list, and its events sit first, last and between others in their dates' lists, so
// restoring them anywhere else would show
const snapshot = {
  [StorageKeys.calendars]: [garden, work, reading],
  [StorageKeys.eventsById]: {e1: meeting, e2: review, e3: planting, e4: loose, e5: standup},
  [StorageKeys.eventsByDate]: {'2026-03-10': ['e1', 'e3', 'e5'], '2026-04-02': ['e4', 'e2']},
};

// Everything the store and storage hold about calendars and events, to compare before deleting and after Undo
const readAll = (state: RootState) => ({
  calendars: selectCalendarsList(state),
  active: selectActiveCalendars(state),
  eventsById: selectEventsById(state),
  eventsByDate: selectAllEventsByDate(state),
  calendarsMap: selectCalendarsMap(state),
  storedCalendars: readStorage(StorageKeys.calendars),
  storedEventsById: readStorage(StorageKeys.eventsById),
  storedEventsByDate: readStorage(StorageKeys.eventsByDate),
});

// The store after one save, so storage holds what the app would have saved before the deletion
const buildSavedStore = () => {
  const store = buildStoreFromStorage(snapshot);
  store.dispatch(toggleActiveCalendar(work.id));
  store.dispatch(editEvent({oldEvent: loose, newEvent: loose}));
  store.dispatch(createCalendar('Scratch'));
  const scratch = selectCalendarsList(store.getState())[3];
  store.dispatch(deleteCalendarWithUndo({id: scratch.id, events: {kind: 'delete'}}));

  return store;
};

describe('undoing a calendar deletion', () => {
  it('puts back a calendar whose events were moved to No calendar, exactly as it was, in the store and in storage', () => {
    const store = buildSavedStore();
    const before = readAll(store.getState());

    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'move', to: null}}));

    expect(selectCalendarsList(store.getState())).toEqual([garden, reading]);
    expect(selectEventsById(store.getState()).e1.eventCalendar).toBeNull();
    expect(deleted).not.toBeNull();

    store.dispatch(restoreCalendar(deleted!));

    expect(readAll(store.getState())).toEqual(before);
  });

  it('puts back a calendar deleted with its events, each event back in its place, in the store and in storage', () => {
    const store = buildSavedStore();
    const before = readAll(store.getState());

    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'delete'}}));

    expect(selectEventsById(store.getState())).toEqual({e3: planting, e4: loose});
    expect(selectAllEventsByDate(store.getState())).toEqual({'2026-03-10': ['e3'], '2026-04-02': ['e4']});

    store.dispatch(restoreCalendar(deleted!));

    expect(readAll(store.getState())).toEqual(before);
    expect(selectAllEventsByDate(store.getState())).toEqual(snapshot[StorageKeys.eventsByDate]);
  });

  it('puts back a calendar whose events were moved to another calendar', () => {
    const store = buildSavedStore();
    const before = readAll(store.getState());

    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'move', to: garden.id}}));
    store.dispatch(restoreCalendar(deleted!));

    expect(readAll(store.getState())).toEqual(before);
  });

  it('puts back the last calendar, deleted with its events', () => {
    const store = buildStoreFromStorage({...snapshot, [StorageKeys.calendars]: [work]});
    const {eventsById, eventsByDate, calendarsMap} = readAll(store.getState());
    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'delete'}}));

    expect(selectCalendarsList(store.getState())).toEqual([]);

    store.dispatch(restoreCalendar(deleted!));

    expect(readAll(store.getState())).toMatchObject({calendars: [work], eventsById, eventsByDate, calendarsMap});
    expect(readStorage(StorageKeys.calendars)).toEqual([work]);
    expect(readStorage(StorageKeys.eventsById)).toEqual(eventsById);
    expect(readStorage(StorageKeys.eventsByDate)).toEqual(eventsByDate);
  });

  it('returns nothing to undo when nothing was deleted', () => {
    const store = buildStoreFromStorage(snapshot);

    expect(store.dispatch(deleteCalendarWithUndo({id: 'gone', events: {kind: 'delete'}}))).toBeNull();
    expect(store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'move', to: work.id}}))).toBeNull();
    expect(selectCalendarsList(store.getState())).toEqual([garden, work, reading]);
  });

  it('does nothing once another calendar has taken the name', () => {
    const store = buildStoreFromStorage(snapshot);
    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'move', to: null}}));
    store.dispatch(createCalendar('work'));
    const after = readAll(store.getState());

    store.dispatch(restoreCalendar(deleted!));

    expect(readAll(store.getState())).toEqual(after);
  });

  it('only brings back events still where the deletion left them, and counts agree', () => {
    const store = buildStoreFromStorage(snapshot);
    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'move', to: null}}));
    const movedReview = {...review, eventCalendar: null};
    // in between: one moved event is deleted, another given to Garden
    store.dispatch(deleteEvent(movedReview));
    store.dispatch(
      editEvent({oldEvent: {...standup, eventCalendar: null}, newEvent: {...standup, eventCalendar: garden.id}}),
    );

    store.dispatch(restoreCalendar(deleted!));

    const state = store.getState();
    expect(selectEventsById(state)).toEqual({
      e1: meeting,
      e3: planting,
      e4: loose,
      e5: {...standup, eventCalendar: garden.id},
    });
    expect(selectCalendarsMap(state)).toEqual({
      '2026-03': {[work.id]: 1, [garden.id]: 2},
      '2026-04': {[NO_CALENDAR]: 1},
    });
  });

  it('does not re-add a deleted event that was added again in between', () => {
    const store = buildStoreFromStorage(snapshot);
    const deleted = store.dispatch(deleteCalendarWithUndo({id: work.id, events: {kind: 'delete'}}));
    store.dispatch(addEvent(meeting));

    store.dispatch(restoreCalendar(deleted!));

    expect(selectAllEventsByDate(store.getState())['2026-03-10']).toEqual(['e3', 'e1', 'e5']);
    expect(selectEventsById(store.getState()).e5).toEqual(standup);
  });
});
