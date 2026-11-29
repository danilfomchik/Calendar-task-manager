import {FormEvent, useEffect, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import {addEvent} from '@/redux/events/eventsSlice';
import {selectActiveCalendars, selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {TDateKey} from '@/services/dateUtils';
import {createEventObj} from '@/services/eventUtils';
import {CalendarsNames} from '@/types/types';

// Calendar last used with Quick add in this session (module state: survives day navigation, not a reload)
let lastUsedCalendar: CalendarsNames | null = null;

// How long an empty submission keeps the field in its invalid state
const EMPTY_NUDGE_MS = 1600;

// Quick add's state: a title plus a calendar choice, added on the Viewed day through `addEvent` (the full form's own
// action, so persistence and the calendar event-count map stay in sync). Default calendar: the single Active
// calendar, else the last one used with Quick add, else the first calendar. An explicit pick holds only while the
// Calendar filter it was made under is unchanged.
export const useBoardQuickAdd = (date: TDateKey) => {
  const dispatch = useAppDispatch();
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsList = useSelector(selectCalendarsList);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [isEmptyNudge, setIsEmptyNudge] = useState(false);
  const filterKey = activeCalendars.join('|');
  const [picked, setPicked] = useState<{calendar: CalendarsNames; filterKey: string} | null>(null);

  useEffect(() => {
    if (!isEmptyNudge) return;

    const timer = setTimeout(() => setIsEmptyNudge(false), EMPTY_NUDGE_MS);

    return () => clearTimeout(timer);
  }, [isEmptyNudge]);

  const defaultCalendar =
    activeCalendars.length === 1 ? activeCalendars[0] : (lastUsedCalendar ?? calendarsList[0].name);
  const calendar = picked?.filterKey === filterKey ? picked.calendar : defaultCalendar;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    inputRef.current?.focus();

    if (!title.trim()) {
      setIsEmptyNudge(true);

      return;
    }

    dispatch(addEvent(createEventObj({title, date, eventCalendar: calendar})));
    lastUsedCalendar = calendar;
    setTitle('');
  };

  return {
    inputRef,
    calendarsList,
    calendar,
    title,
    isEmptyNudge,
    handleSubmit,
    changeTitle: (value: string) => {
      setTitle(value);
      setIsEmptyNudge(false);
    },
    pickCalendar: (name: CalendarsNames) => setPicked({calendar: name, filterKey}),
  };
};
