import {FormEvent, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import {useTransientFlag} from '@/hooks/useTransientFlag';
import {useTransientValue} from '@/hooks/useTransientValue';
import {addEvent} from '@/redux/events/eventsSlice';
import {selectActiveCalendars, selectCalendarsList, selectNewEventCalendar} from '@/redux/myCalendars/selectors';
import {TCalendarId} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {getCalendarColor, getCalendarName} from '@/services/calendars';
import {TDateKey} from '@/services/dateUtils';
import {createEventObj} from '@/services/eventUtils';

// How long an empty submission keeps the field in its invalid state
const EMPTY_NUDGE_MS = 1600;

// How long the screen-reader confirmation of an add stays in the status line before it clears
const ADDED_STATUS_MS = 4000;

// Quick add's state: a title plus a calendar choice, added on the Viewed day through `addEvent` (the full form's own
// action, so persistence and the calendar event-count map stay in sync). Default calendar: the form's shared rule
// (selectNewEventCalendar: the single Active calendar, else No calendar). An explicit pick, a calendar or No calendar,
// holds only while the Calendar filter it was made under is unchanged.
export const useBoardQuickAdd = (date: TDateKey) => {
  const dispatch = useAppDispatch();
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsList = useSelector(selectCalendarsList);
  const defaultCalendar = useSelector(selectNewEventCalendar);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  // An empty submission keeps the field in its invalid state for a moment
  const [isEmptyNudge, nudgeEmpty, clearEmptyNudge] = useTransientFlag(EMPTY_NUDGE_MS);
  // The last add, for the polite status line; `id` re-mounts the message so two identical adds both announce
  const [added, setAdded] = useTransientValue<{id: number; message: string}>(ADDED_STATUS_MS);
  const filterKey = activeCalendars.join('|');
  const [picked, setPicked] = useState<{calendar: TCalendarId | null; filterKey: string} | null>(null);

  // a picked calendar deleted since falls back to the default
  const isPickStillValid =
    picked?.filterKey === filterKey &&
    (picked.calendar === null || calendarsList.some(calendar => calendar.id === picked.calendar));
  const calendar = isPickStillValid ? picked.calendar : defaultCalendar;
  const calendarName = getCalendarName(calendarsList, calendar);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.focus();

    if (!title.trim()) {
      setAdded(null);
      nudgeEmpty();

      return;
    }

    dispatch(addEvent(createEventObj({title, date, eventCalendar: calendar})));
    setAdded(prev => ({id: (prev?.id ?? 0) + 1, message: `Added “${title.trim()}” to ${calendarName}`}));
    setTitle('');
  };

  return {
    inputRef,
    calendarsList,
    calendar,
    calendarName,
    calendarColor: getCalendarColor(calendarsList, calendar),
    title,
    isEmptyNudge,
    added,
    handleSubmit,
    changeTitle: (value: string) => {
      setTitle(value);
      clearEmptyNudge();
    },
    pickCalendar: (calendarId: TCalendarId | null) => setPicked({calendar: calendarId, filterKey}),
  };
};
