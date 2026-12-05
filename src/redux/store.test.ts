import {describe, expect, it} from 'vitest';

import {buildStoreFromStorage, readStorage} from '@/test/storeFromStorage';
import {CalendarsNames, StorageKeys} from '@/types/types';

import {selectDayNote} from './dayNotes/selectors';
import {addEvent, deleteEvent, editEvent} from './events/eventsSlice';
import {selectAllEventsByDate, selectDayEvents, selectEventsById} from './events/selectors';
import {selectGeolocationStatus, selectLocation} from './location/selectors';
import {selectCalendarsMap} from './myCalendars/selectors';

const meeting = {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: CalendarsNames.work};
const gym = {id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: CalendarsNames.health};
const dentist = {id: 'e3', title: 'Dentist', date: '2026-04-02', eventCalendar: CalendarsNames.health};

const storedEvents = {
  [StorageKeys.eventsById]: {e1: meeting, e2: gym, e3: dentist},
  [StorageKeys.eventsByDate]: {'2026-03-10': ['e1'], '2026-03-12': ['e2'], '2026-04-02': ['e3']},
};

describe('store hydrated from localStorage', () => {
  it('loads the saved events by id and by date', () => {
    const store = buildStoreFromStorage(storedEvents);

    expect(selectEventsById(store.getState())).toEqual({e1: meeting, e2: gym, e3: dentist});
    expect(selectAllEventsByDate(store.getState())).toEqual({
      '2026-03-10': ['e1'],
      '2026-03-12': ['e2'],
      '2026-04-02': ['e3'],
    });
    expect(selectDayEvents(store.getState(), '2026-03-12')).toEqual([gym]);
  });

  it('builds the per-month per-calendar count map from the saved events', () => {
    const store = buildStoreFromStorage(storedEvents);

    expect(selectCalendarsMap(store.getState())).toEqual({
      '2026-03': {Work: 1, Personal: 0, Health: 1, Holidays: 0},
      '2026-04': {Work: 0, Personal: 0, Health: 1, Holidays: 0},
    });
  });

  it('loads the saved Day notes', () => {
    const store = buildStoreFromStorage({[StorageKeys.dayNotes]: {'2026-03-10': 'Bring slides'}});

    expect(selectDayNote('2026-03-10')(store.getState())).toBe('Bring slides');
    expect(selectDayNote('2026-03-11')(store.getState())).toBeUndefined();
  });

  it('loads the saved Conditions location and only a persisted geolocation answer', () => {
    const lisbon = {latitude: 38.72, longitude: -9.14, name: 'Lisbon', source: 'city'};

    const granted = buildStoreFromStorage({
      [StorageKeys.conditionsLocation]: {location: lisbon, geolocationStatus: 'granted'},
    });

    expect(selectLocation(granted.getState())).toEqual(lisbon);
    expect(selectGeolocationStatus(granted.getState())).toBe('granted');

    const interrupted = buildStoreFromStorage({
      [StorageKeys.conditionsLocation]: {location: null, geolocationStatus: 'pending'},
    });

    expect(selectGeolocationStatus(interrupted.getState())).toBe('idle');
  });

  it('starts empty when nothing is saved', () => {
    const store = buildStoreFromStorage();

    expect(selectEventsById(store.getState())).toEqual({});
    expect(selectAllEventsByDate(store.getState())).toEqual({});
    expect(selectCalendarsMap(store.getState())).toEqual({});
    expect(selectDayNote('2026-03-10')(store.getState())).toBeUndefined();
    expect(selectLocation(store.getState())).toBeNull();
    expect(selectGeolocationStatus(store.getState())).toBe('idle');
  });
});

describe('event actions on a hydrated store', () => {
  it('adding an event shows it, counts it and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);
    const lunch = {id: 'e4', title: 'Lunch', date: '2026-03-10', eventCalendar: CalendarsNames.personal};

    store.dispatch(addEvent(lunch));

    expect(selectDayEvents(store.getState(), '2026-03-10')).toEqual([meeting, lunch]);
    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({Work: 1, Personal: 1, Health: 1, Holidays: 0});
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym, e3: dentist, e4: lunch});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({
      '2026-03-10': ['e1', 'e4'],
      '2026-03-12': ['e2'],
      '2026-04-02': ['e3'],
    });
  });

  it('editing an event into another month and calendar moves it, recounts and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);
    const movedGym = {...gym, date: '2026-04-20', eventCalendar: CalendarsNames.personal};

    store.dispatch(editEvent({oldEvent: gym, newEvent: movedGym}));

    expect(selectDayEvents(store.getState(), '2026-03-12')).toBeUndefined();
    expect(selectDayEvents(store.getState(), '2026-04-20')).toEqual([movedGym]);
    expect(selectCalendarsMap(store.getState())).toEqual({
      '2026-03': {Work: 1, Personal: 0, Health: 0, Holidays: 0},
      '2026-04': {Work: 0, Personal: 1, Health: 1, Holidays: 0},
    });
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: movedGym, e3: dentist});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({
      '2026-03-10': ['e1'],
      '2026-04-02': ['e3'],
      '2026-04-20': ['e2'],
    });
  });

  it('deleting the last event of a month removes it, drops the month from the counts and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);

    store.dispatch(deleteEvent(dentist));

    expect(selectEventsById(store.getState())).toEqual({e1: meeting, e2: gym});
    expect(selectDayEvents(store.getState(), '2026-04-02')).toBeUndefined();
    expect(selectCalendarsMap(store.getState())).toEqual({
      '2026-03': {Work: 1, Personal: 0, Health: 1, Holidays: 0},
    });
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({'2026-03-10': ['e1'], '2026-03-12': ['e2']});
  });

  it('saved events survive a reload: a store built from what was saved shows the same events and counts', () => {
    const store = buildStoreFromStorage(storedEvents);
    const lunch = {id: 'e4', title: 'Lunch', date: '2026-05-01', eventCalendar: CalendarsNames.holidays};

    store.dispatch(addEvent(lunch));
    store.dispatch(deleteEvent(meeting));

    const reloaded = buildStoreFromStorage();

    expect(selectEventsById(reloaded.getState())).toEqual(selectEventsById(store.getState()));
    expect(selectCalendarsMap(reloaded.getState())).toEqual({
      '2026-03': {Work: 0, Personal: 0, Health: 1, Holidays: 0},
      '2026-04': {Work: 0, Personal: 0, Health: 1, Holidays: 0},
      '2026-05': {Work: 0, Personal: 0, Health: 0, Holidays: 1},
    });
  });
});
