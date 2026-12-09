import {describe, expect, it} from 'vitest';

import {NO_CALENDAR} from '@/services/constants';
import {buildStoreFromStorage, readStorage} from '@/test/storeFromStorage';
import {StorageKeys} from '@/types/types';

import {selectAllEventsByDate, selectEventsById} from './events/selectors';
import {deleteCalendar, toggleActiveCalendar} from './myCalendars/myCalendarsSlice';
import {selectActiveCalendars, selectCalendarsList, selectCalendarsMap} from './myCalendars/selectors';

const work = {id: 'default-work', name: 'Work', color: '#8b5cf6'};
const garden = {id: 'a1b2c3', name: 'Garden', color: '#e046e8'};

const meeting = {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: work.id};
const review = {id: 'e2', title: 'Review', date: '2026-04-02', eventCalendar: work.id};
const planting = {id: 'e3', title: 'Planting', date: '2026-03-10', eventCalendar: garden.id};
const loose = {id: 'e4', title: 'Loose', date: '2026-04-02', eventCalendar: null};

const snapshot = {
  [StorageKeys.calendars]: [work, garden],
  [StorageKeys.eventsById]: {e1: meeting, e2: review, e3: planting, e4: loose},
  [StorageKeys.eventsByDate]: {'2026-03-10': ['e1', 'e3'], '2026-04-02': ['e2', 'e4']},
};

describe('deleting a calendar and its events', () => {
  it('removes the calendar and its events; the count map and saved storage agree', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'delete'}}));

    const state = store.getState();
    expect(selectCalendarsList(state)).toEqual([garden]);
    expect(selectEventsById(state)).toEqual({e3: planting, e4: loose});
    expect(selectAllEventsByDate(state)).toEqual({'2026-03-10': ['e3'], '2026-04-02': ['e4']});
    expect(selectCalendarsMap(state)).toEqual({'2026-03': {[garden.id]: 1}, '2026-04': {[NO_CALENDAR]: 1}});
    expect(readStorage(StorageKeys.calendars)).toEqual([garden]);
    expect(readStorage(StorageKeys.eventsById)).toEqual({e3: planting, e4: loose});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({'2026-03-10': ['e3'], '2026-04-02': ['e4']});
  });

  it('drops a date that has no events left', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: garden.id, events: {kind: 'delete'}}));
    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'delete'}}));

    expect(selectAllEventsByDate(store.getState())).toEqual({'2026-04-02': ['e4']});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({'2026-04-02': ['e4']});
  });
});

describe('deleting a calendar and moving its events', () => {
  it('moves them to another calendar; the count map and saved storage agree', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: garden.id}}));

    const moved = {e1: {...meeting, eventCalendar: garden.id}, e2: {...review, eventCalendar: garden.id}};
    const state = store.getState();
    expect(selectCalendarsList(state)).toEqual([garden]);
    expect(selectEventsById(state)).toEqual({...moved, e3: planting, e4: loose});
    expect(selectAllEventsByDate(state)).toEqual(snapshot[StorageKeys.eventsByDate]);
    expect(selectCalendarsMap(state)).toEqual({
      '2026-03': {[garden.id]: 2},
      '2026-04': {[garden.id]: 1, [NO_CALENDAR]: 1},
    });
    expect(readStorage(StorageKeys.calendars)).toEqual([garden]);
    expect(readStorage(StorageKeys.eventsById)).toEqual({...moved, e3: planting, e4: loose});
  });

  it('moves them to No calendar, counted in the No-calendar bucket', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: null}}));

    const moved = {e1: {...meeting, eventCalendar: null}, e2: {...review, eventCalendar: null}};
    const state = store.getState();
    expect(selectEventsById(state)).toEqual({...moved, e3: planting, e4: loose});
    expect(selectCalendarsMap(state)).toEqual({
      '2026-03': {[garden.id]: 1, [NO_CALENDAR]: 1},
      '2026-04': {[NO_CALENDAR]: 2},
    });
    expect(readStorage(StorageKeys.eventsById)).toEqual({...moved, e3: planting, e4: loose});
  });

  it('ignores a move onto the calendar being deleted', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: work.id}}));

    expect(selectCalendarsList(store.getState())).toEqual([work, garden]);
    expect(selectEventsById(store.getState())).toEqual(snapshot[StorageKeys.eventsById]);
  });

  it('ignores a move onto a calendar that does not exist, so no event points at a missing calendar', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: 'gone'}}));

    const state = store.getState();
    expect(selectCalendarsList(state)).toEqual([work, garden]);
    expect(selectEventsById(state)).toEqual(snapshot[StorageKeys.eventsById]);
    expect(selectCalendarsMap(state)).toEqual({
      '2026-03': {[work.id]: 1, [garden.id]: 1},
      '2026-04': {[work.id]: 1, [NO_CALENDAR]: 1},
    });
    expect(readStorage(StorageKeys.calendars)).toEqual([work, garden]);
    expect(readStorage(StorageKeys.eventsById)).toEqual(snapshot[StorageKeys.eventsById]);
  });
});

describe('deleting a calendar and the Calendar filter', () => {
  it('removes the calendar from the filter and keeps the other Active entries', () => {
    const store = buildStoreFromStorage(snapshot);
    store.dispatch(toggleActiveCalendar(work.id));
    store.dispatch(toggleActiveCalendar(NO_CALENDAR));

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'delete'}}));

    expect(selectActiveCalendars(store.getState())).toEqual([NO_CALENDAR]);
  });

  it('leaves the filter empty when the only Active calendar is deleted', () => {
    const store = buildStoreFromStorage(snapshot);
    store.dispatch(toggleActiveCalendar(work.id));

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: garden.id}}));

    expect(selectActiveCalendars(store.getState())).toEqual([]);
  });
});

describe('deleting every calendar', () => {
  it('leaves no calendars, saved as an empty list that stays empty on the next load', () => {
    const store = buildStoreFromStorage(snapshot);

    store.dispatch(deleteCalendar({id: work.id, events: {kind: 'move', to: garden.id}}));
    store.dispatch(deleteCalendar({id: garden.id, events: {kind: 'move', to: null}}));

    const allLoose = {
      e1: {...meeting, eventCalendar: null},
      e2: {...review, eventCalendar: null},
      e3: {...planting, eventCalendar: null},
      e4: loose,
    };
    const counts = {'2026-03': {[NO_CALENDAR]: 2}, '2026-04': {[NO_CALENDAR]: 2}};
    expect(selectCalendarsList(store.getState())).toEqual([]);
    expect(selectEventsById(store.getState())).toEqual(allLoose);
    expect(selectCalendarsMap(store.getState())).toEqual(counts);

    const reloaded = buildStoreFromStorage();
    expect(selectCalendarsList(reloaded.getState())).toEqual([]);
    expect(selectEventsById(reloaded.getState())).toEqual(allLoose);
    expect(selectCalendarsMap(reloaded.getState())).toEqual(counts);
  });
});
