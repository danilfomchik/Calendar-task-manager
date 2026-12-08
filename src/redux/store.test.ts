import {describe, expect, it} from 'vitest';

import {CALENDAR_PALETTE, NO_CALENDAR} from '@/services/constants';
import {buildStoreFromStorage, readStorage} from '@/test/storeFromStorage';
import {StorageKeys} from '@/types/types';

import {selectDayNote} from './dayNotes/selectors';
import {addEvent, deleteEvent, editEvent} from './events/eventsSlice';
import {selectAllEventsByDate, selectDayEvents, selectEventsById} from './events/selectors';
import {selectGeolocationStatus, selectLocation} from './location/selectors';
import {
  clearActiveCalendars,
  createCalendar,
  renameCalendar,
  toggleActiveCalendar,
} from './myCalendars/myCalendarsSlice';
import {
  selectActiveCalendars,
  selectAllTimeEventCounts,
  selectCalendarsList,
  selectCalendarsMap,
  selectMonthEventCounts,
  selectNewEventCalendar,
} from './myCalendars/selectors';

// The default calendars' fixed ids, as first run creates them
const WORK = 'default-work';
const PERSONAL = 'default-personal';
const HEALTH = 'default-health';
const HOLIDAYS = 'default-holidays';

const meeting = {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: WORK};
const gym = {id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: HEALTH};
const dentist = {id: 'e3', title: 'Dentist', date: '2026-04-02', eventCalendar: HEALTH};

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
      '2026-03': {[WORK]: 1, [HEALTH]: 1},
      '2026-04': {[HEALTH]: 1},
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

describe('calendars hydrated from localStorage', () => {
  it('creates Work, Personal, Health and Holidays in their colours on first run', () => {
    const store = buildStoreFromStorage();

    expect(selectCalendarsList(store.getState())).toEqual([
      {id: 'default-work', name: 'Work', color: '#8b5cf6'},
      {id: 'default-personal', name: 'Personal', color: '#e046e8'},
      {id: 'default-health', name: 'Health', color: '#facc15'},
      {id: 'default-holidays', name: 'Holidays', color: '#c2410c'},
    ]);
  });

  it('loads a saved calendar list as it is, in its order', () => {
    const calendars = [
      {id: 'a1b2c3', name: 'Garden', color: '#c2410c'},
      {id: WORK, name: 'Job', color: '#8b5cf6'},
    ];

    const store = buildStoreFromStorage({[StorageKeys.calendars]: calendars});

    expect(selectCalendarsList(store.getState())).toEqual(calendars);
  });

  it('saves a changed calendar list, and a reload brings it back', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [{id: 'a1b2c3', name: 'Garden', color: '#c2410c'}]});
    const calendars = [{id: 'a1b2c3', name: 'Allotment', color: '#c2410c'}];

    store.dispatch(renameCalendar({id: 'a1b2c3', name: 'Allotment'}));

    expect(readStorage(StorageKeys.calendars)).toEqual(calendars);
    expect(selectCalendarsList(buildStoreFromStorage().getState())).toEqual(calendars);
  });

  it('loads saved calendar colours as lowercase hex, so they match the palette', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [{id: 'a1b2c3', name: 'Garden', color: '#C2410C'}]});

    expect(selectCalendarsList(store.getState())).toEqual([{id: 'a1b2c3', name: 'Garden', color: '#c2410c'}]);
  });

  it('keeps a saved empty calendar list empty, so deleted defaults never come back', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: []});

    expect(selectCalendarsList(store.getState())).toEqual([]);
  });
});

describe('events saved before calendars had ids', () => {
  const oldStoredEvents = {
    [StorageKeys.eventsById]: {
      e1: {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: 'Work'},
      e2: {id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: 'Health'},
      e3: {id: 'e3', title: 'Trip', date: '2026-04-02', eventCalendar: 'Holidays'},
    },
    [StorageKeys.eventsByDate]: {'2026-03-10': ['e1'], '2026-03-12': ['e2'], '2026-04-02': ['e3']},
  };

  it('puts events saved with an old calendar name in the matching default calendar', () => {
    const store = buildStoreFromStorage(oldStoredEvents);

    expect(selectEventsById(store.getState())).toEqual({
      e1: {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: WORK},
      e2: {id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: HEALTH},
      e3: {id: 'e3', title: 'Trip', date: '2026-04-02', eventCalendar: HOLIDAYS},
    });
    expect(selectCalendarsMap(store.getState())).toEqual({
      '2026-03': {[WORK]: 1, [HEALTH]: 1},
      '2026-04': {[HOLIDAYS]: 1},
    });
  });

  it('turns events with no usable calendar, like ones carrying only their own colour, into No-calendar events', () => {
    const store = buildStoreFromStorage({
      [StorageKeys.calendars]: [{id: 'a1b2c3', name: 'Garden', color: '#c2410c'}],
      [StorageKeys.eventsById]: {
        e1: {id: 'e1', title: 'Old', date: '2026-03-10', color: '#123456'},
        e2: {id: 'e2', title: 'Gone', date: '2026-03-10', eventCalendar: 'deadbeef'},
        e3: {id: 'e3', title: 'Deleted default', date: '2026-03-11', eventCalendar: 'Work'},
        e4: {id: 'e4', title: 'Seeds', date: '2026-03-11', eventCalendar: 'a1b2c3'},
      },
      [StorageKeys.eventsByDate]: {'2026-03-10': ['e1', 'e2'], '2026-03-11': ['e3', 'e4']},
    });

    expect(selectEventsById(store.getState())).toEqual({
      e1: {id: 'e1', title: 'Old', date: '2026-03-10', eventCalendar: null},
      e2: {id: 'e2', title: 'Gone', date: '2026-03-10', eventCalendar: null},
      e3: {id: 'e3', title: 'Deleted default', date: '2026-03-11', eventCalendar: null},
      e4: {id: 'e4', title: 'Seeds', date: '2026-03-11', eventCalendar: 'a1b2c3'},
    });
    expect(selectCalendarsMap(store.getState())).toEqual({'2026-03': {[NO_CALENDAR]: 3, a1b2c3: 1}});
  });

  it('leaves storage as it was at load, and writes the new shape at the next event save', () => {
    const store = buildStoreFromStorage({
      ...oldStoredEvents,
      [StorageKeys.eventsById]: {
        ...oldStoredEvents[StorageKeys.eventsById],
        e4: {id: 'e4', title: 'Old', date: '2026-04-02', color: '#123456'},
      },
      [StorageKeys.eventsByDate]: {...oldStoredEvents[StorageKeys.eventsByDate], '2026-04-02': ['e3', 'e4']},
    });

    expect(readStorage(StorageKeys.eventsById)).toEqual({
      e1: {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: 'Work'},
      e2: {id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: 'Health'},
      e3: {id: 'e3', title: 'Trip', date: '2026-04-02', eventCalendar: 'Holidays'},
      e4: {id: 'e4', title: 'Old', date: '2026-04-02', color: '#123456'},
    });
    expect(readStorage(StorageKeys.calendars)).toBeUndefined();

    store.dispatch(deleteEvent({id: 'e2', title: 'Gym', date: '2026-03-12', eventCalendar: HEALTH}));

    expect(readStorage(StorageKeys.eventsById)).toEqual({
      e1: {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: WORK},
      e3: {id: 'e3', title: 'Trip', date: '2026-04-02', eventCalendar: HOLIDAYS},
      e4: {id: 'e4', title: 'Old', date: '2026-04-02', eventCalendar: null},
    });
  });
});

describe('event actions on a hydrated store', () => {
  it('adding an event shows it, counts it and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);
    const lunch = {id: 'e4', title: 'Lunch', date: '2026-03-10', eventCalendar: PERSONAL};

    store.dispatch(addEvent(lunch));

    expect(selectDayEvents(store.getState(), '2026-03-10')).toEqual([meeting, lunch]);
    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({[WORK]: 1, [PERSONAL]: 1, [HEALTH]: 1});
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym, e3: dentist, e4: lunch});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({
      '2026-03-10': ['e1', 'e4'],
      '2026-03-12': ['e2'],
      '2026-04-02': ['e3'],
    });
  });

  it('editing an event into another month and calendar moves it, recounts and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);
    const movedGym = {...gym, date: '2026-04-20', eventCalendar: PERSONAL};

    store.dispatch(editEvent({oldEvent: gym, newEvent: movedGym}));

    expect(selectDayEvents(store.getState(), '2026-03-12')).toBeUndefined();
    expect(selectDayEvents(store.getState(), '2026-04-20')).toEqual([movedGym]);
    expect(selectCalendarsMap(store.getState())).toEqual({
      '2026-03': {[WORK]: 1},
      '2026-04': {[PERSONAL]: 1, [HEALTH]: 1},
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
      '2026-03': {[WORK]: 1, [HEALTH]: 1},
    });
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym});
    expect(readStorage(StorageKeys.eventsByDate)).toEqual({'2026-03-10': ['e1'], '2026-03-12': ['e2']});
  });

  it('saved events survive a reload: a store built from what was saved shows the same events and counts', () => {
    const store = buildStoreFromStorage(storedEvents);
    const lunch = {id: 'e4', title: 'Lunch', date: '2026-05-01', eventCalendar: HOLIDAYS};

    store.dispatch(addEvent(lunch));
    store.dispatch(deleteEvent(meeting));

    const reloaded = buildStoreFromStorage();

    expect(selectEventsById(reloaded.getState())).toEqual(selectEventsById(store.getState()));
    expect(selectCalendarsMap(reloaded.getState())).toEqual({
      '2026-03': {[HEALTH]: 1},
      '2026-04': {[HEALTH]: 1},
      '2026-05': {[HOLIDAYS]: 1},
    });
  });
});

describe('the calendar a new event goes to', () => {
  it('is No calendar when no calendar is Active', () => {
    const store = buildStoreFromStorage();

    expect(selectNewEventCalendar(store.getState())).toBeNull();
  });

  it('is the Active calendar when exactly one is chosen', () => {
    const store = buildStoreFromStorage();

    store.dispatch(toggleActiveCalendar(HEALTH));

    expect(selectNewEventCalendar(store.getState())).toBe(HEALTH);
  });

  it('is No calendar when several calendars are Active', () => {
    const store = buildStoreFromStorage();

    store.dispatch(toggleActiveCalendar(HEALTH));
    store.dispatch(toggleActiveCalendar(WORK));

    expect(selectNewEventCalendar(store.getState())).toBeNull();
  });

  it('is No calendar when the only Active entry is No calendar', () => {
    const store = buildStoreFromStorage();

    store.dispatch(toggleActiveCalendar(NO_CALENDAR));

    expect(selectNewEventCalendar(store.getState())).toBeNull();
  });
});

describe('No-calendar events', () => {
  const errand = {id: 'n1', title: 'Errand', date: '2026-03-15', eventCalendar: null};

  it('adding one counts it in the No-calendar bucket and saves it', () => {
    const store = buildStoreFromStorage(storedEvents);

    store.dispatch(addEvent(errand));

    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({[WORK]: 1, [HEALTH]: 1, [NO_CALENDAR]: 1});
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym, e3: dentist, n1: errand});
  });

  it('editing an event out of its calendar, and back into one, moves its count between buckets', () => {
    const store = buildStoreFromStorage(storedEvents);
    const gymWithoutCalendar = {...gym, eventCalendar: null};

    store.dispatch(editEvent({oldEvent: gym, newEvent: gymWithoutCalendar}));

    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({[WORK]: 1, [NO_CALENDAR]: 1});
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gymWithoutCalendar, e3: dentist});

    store.dispatch(editEvent({oldEvent: gymWithoutCalendar, newEvent: {...gym, eventCalendar: PERSONAL}}));

    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({[WORK]: 1, [PERSONAL]: 1});
  });

  it('deleting the last one empties the No-calendar bucket', () => {
    const store = buildStoreFromStorage(storedEvents);

    store.dispatch(addEvent(errand));
    store.dispatch(deleteEvent(errand));

    expect(selectCalendarsMap(store.getState())['2026-03']).toEqual({[WORK]: 1, [HEALTH]: 1});
    expect(readStorage(StorageKeys.eventsById)).toEqual({e1: meeting, e2: gym, e3: dentist});
  });

  it('"No calendar" toggles in and out of the Calendar filter, and Clear filter removes it', () => {
    const store = buildStoreFromStorage();

    store.dispatch(toggleActiveCalendar(NO_CALENDAR));
    store.dispatch(toggleActiveCalendar(WORK));

    expect(selectActiveCalendars(store.getState())).toEqual([NO_CALENDAR, WORK]);

    store.dispatch(toggleActiveCalendar(NO_CALENDAR));

    expect(selectActiveCalendars(store.getState())).toEqual([WORK]);

    store.dispatch(toggleActiveCalendar(NO_CALENDAR));
    store.dispatch(clearActiveCalendars());

    expect(selectActiveCalendars(store.getState())).toEqual([]);
  });
});

describe('the counts the Calendars page shows', () => {
  it("has a calendar's events in one month beside its events across all dates", () => {
    const store = buildStoreFromStorage(storedEvents);
    const state = store.getState();

    expect(selectMonthEventCounts(state, '2026-03')).toEqual({[WORK]: 1, [HEALTH]: 1});
    expect(selectMonthEventCounts(state, '2026-04')).toEqual({[HEALTH]: 1});
    expect(selectAllTimeEventCounts(state)).toEqual({[WORK]: 1, [HEALTH]: 2});
  });

  it('has nothing for a month without events, and follows an added event', () => {
    const store = buildStoreFromStorage(storedEvents);

    expect(selectMonthEventCounts(store.getState(), '2026-05')).toEqual({});

    store.dispatch(addEvent({id: 'e9', title: 'Run', date: '2026-05-01', eventCalendar: HEALTH}));

    expect(selectMonthEventCounts(store.getState(), '2026-05')).toEqual({[HEALTH]: 1});
    expect(selectAllTimeEventCounts(store.getState())[HEALTH]).toBe(3);
  });
});

describe('a calendar created in a colour picked first', () => {
  it('gets that palette colour, else the first unused one', () => {
    const store = buildStoreFromStorage({});
    const [first] = CALENDAR_PALETTE;

    store.dispatch(createCalendar('Garden', first.color));
    store.dispatch(createCalendar('Reading', '#123456'));

    const [garden, reading] = selectCalendarsList(store.getState()).slice(-2);
    expect(garden.color).toBe(first.color);
    expect(CALENDAR_PALETTE.some(({color}) => color === reading.color)).toBe(true);
  });
});
