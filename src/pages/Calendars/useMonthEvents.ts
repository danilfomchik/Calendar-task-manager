import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {selectEventsById} from '@/redux/events/selectors';

// The shown month's events, sorted by date then title, derived from the events (nothing stored)
export const useMonthEvents = () => {
  const eventsById = useSelector(selectEventsById);
  const {monthKey} = useCalendarsMonth();

  return useMemo(
    () =>
      Object.values(eventsById)
        .filter(event => event.date.startsWith(monthKey))
        .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)),
    [eventsById, monthKey],
  );
};
