import {describe, expect, it} from 'vitest';

import {isCalendarColorAllowed} from '@/services/colorDistance';
import {CALENDAR_PALETTE, DEFAULT_CALENDARS, NO_CALENDAR} from '@/services/constants';
import {buildStoreFromStorage, readStorage} from '@/test/storeFromStorage';
import {StorageKeys} from '@/types/types';

import {selectEventsById} from './events/selectors';
import {
  createCalendar,
  moveCalendar,
  recolourCalendar,
  renameCalendar,
  toggleActiveCalendar,
} from './myCalendars/myCalendarsSlice';
import {selectActiveCalendars, selectAllTimeEventCounts, selectCalendarsList} from './myCalendars/selectors';

const work = {id: 'default-work', name: 'Work', color: '#8b5cf6'};
const garden = {id: 'a1b2c3', name: 'Garden', color: '#e046e8'};
const meeting = {id: 'e1', title: 'Meeting', date: '2026-03-10', eventCalendar: work.id};
const storedEvents = {
  [StorageKeys.eventsById]: {e1: meeting},
  [StorageKeys.eventsByDate]: {'2026-03-10': ['e1']},
};

describe('creating a calendar on the Calendars page', () => {
  it('adds it at the end with the first palette colour no calendar uses yet, and saves it', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    const {payload} = store.dispatch(createCalendar('  Reading  '));
    const reading = {id: payload.id, name: 'Reading', color: '#facc15'};

    expect(selectCalendarsList(store.getState())).toEqual([work, garden, reading]);
    expect(readStorage(StorageKeys.calendars)).toEqual([work, garden, reading]);
  });

  it('refuses an empty name and a name another calendar has, ignoring case and surrounding spaces', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    store.dispatch(createCalendar('   '));
    store.dispatch(createCalendar(' gARDEN '));

    expect(selectCalendarsList(store.getState())).toEqual([work, garden]);
    expect(readStorage(StorageKeys.calendars)).toEqual([work, garden]);
  });
});

describe('renaming a calendar', () => {
  it('saves the new name, keeps its events in it and leaves the Calendar filter alone', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden], ...storedEvents});
    store.dispatch(toggleActiveCalendar(work.id));

    store.dispatch(renameCalendar({id: work.id, name: ' Job '}));

    const job = {...work, name: 'Job'};
    expect(selectCalendarsList(store.getState())).toEqual([job, garden]);
    expect(readStorage(StorageKeys.calendars)).toEqual([job, garden]);
    expect(selectEventsById(store.getState())).toEqual({e1: meeting});
    expect(selectActiveCalendars(store.getState())).toEqual([work.id]);
  });

  it('lets a calendar change the case of its own name', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    store.dispatch(renameCalendar({id: work.id, name: 'WORK'}));

    expect(selectCalendarsList(store.getState())).toEqual([{...work, name: 'WORK'}, garden]);
  });

  it('refuses an empty name or one another calendar has, keeping the previous name', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    store.dispatch(renameCalendar({id: work.id, name: ''}));
    store.dispatch(renameCalendar({id: work.id, name: 'garden '}));

    expect(selectCalendarsList(store.getState())).toEqual([work, garden]);
    expect(readStorage(StorageKeys.calendars)).toEqual([work, garden]);
  });
});

describe('recolouring a calendar', () => {
  it('saves the new colour, even one another calendar already has, and leaves the Calendar filter alone', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});
    store.dispatch(toggleActiveCalendar(garden.id));

    store.dispatch(recolourCalendar({id: work.id, color: garden.color}));

    expect(selectCalendarsList(store.getState())).toEqual([{...work, color: garden.color}, garden]);
    expect(readStorage(StorageKeys.calendars)).toEqual([{...work, color: garden.color}, garden]);
    expect(selectActiveCalendars(store.getState())).toEqual([garden.id]);
  });

  it('saves a custom colour as lowercase hex', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    store.dispatch(recolourCalendar({id: work.id, color: '#B45309'}));

    expect(selectCalendarsList(store.getState())[0].color).toBe('#b45309');
    expect((readStorage(StorageKeys.calendars) as {color: string}[])[0].color).toBe('#b45309');
  });

  it.each([
    ['one the interface uses', '#35e08a'],
    ['one too dark to see', '#101010'],
    ['white, which No calendar uses', '#ffffff'],
    ['something that is not a colour', 'rebeccapurple'],
  ])('refuses %s', (_, color) => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden]});

    store.dispatch(recolourCalendar({id: work.id, color}));

    expect(selectCalendarsList(store.getState())).toEqual([work, garden]);
  });
});

describe('the calendar palette', () => {
  it("keeps every colour clear of the interface channels and holds the default calendars' colours", () => {
    const colors: string[] = CALENDAR_PALETTE.map(({color}) => color);

    expect(colors.length).toBeGreaterThanOrEqual(10);
    expect(colors.filter(color => !isCalendarColorAllowed(color))).toEqual([]);
    expect(DEFAULT_CALENDARS.map(({color}) => color).every(color => colors.includes(color))).toBe(true);
  });

  it('starts over once every palette colour is in use, so new calendars still get a colour', () => {
    const calendars = CALENDAR_PALETTE.map(({name, color}) => ({id: name.toLowerCase(), name, color}));
    const store = buildStoreFromStorage({[StorageKeys.calendars]: calendars});

    store.dispatch(createCalendar('One more'));

    expect(selectCalendarsList(store.getState()).at(-1)?.color).toBe(CALENDAR_PALETTE[0].color);
  });
});

describe('all-time event counts on the Calendars page', () => {
  it("counts each calendar's and No calendar's events across every date", () => {
    const store = buildStoreFromStorage({
      [StorageKeys.calendars]: [work, garden],
      [StorageKeys.eventsById]: {
        e1: meeting,
        e2: {id: 'e2', title: 'Review', date: '2027-01-04', eventCalendar: work.id},
        e3: {id: 'e3', title: 'Loose', date: '2026-03-10', eventCalendar: null},
      },
      [StorageKeys.eventsByDate]: {'2026-03-10': ['e1', 'e3'], '2027-01-04': ['e2']},
    });

    expect(selectAllTimeEventCounts(store.getState())).toEqual({[work.id]: 2, [NO_CALENDAR]: 1});
  });
});

describe('reordering calendars', () => {
  const health = {id: 'default-health', name: 'Health', color: '#22c55e'};

  it('moves a calendar to a new place, saves the order and keeps it after a reload', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden, health]});

    store.dispatch(moveCalendar({id: health.id, toIndex: 0}));

    expect(selectCalendarsList(store.getState())).toEqual([health, work, garden]);
    expect(readStorage(StorageKeys.calendars)).toEqual([health, work, garden]);
    expect(selectCalendarsList(buildStoreFromStorage().getState())).toEqual([health, work, garden]);
  });

  it('leaves the order alone when a calendar is moved past either end or does not exist', () => {
    const store = buildStoreFromStorage({[StorageKeys.calendars]: [work, garden, health]});

    store.dispatch(moveCalendar({id: work.id, toIndex: -1}));
    store.dispatch(moveCalendar({id: health.id, toIndex: 3}));
    store.dispatch(moveCalendar({id: 'gone', toIndex: 0}));

    expect(selectCalendarsList(store.getState())).toEqual([work, garden, health]);
    expect(readStorage(StorageKeys.calendars)).toEqual([work, garden, health]);
  });
});
