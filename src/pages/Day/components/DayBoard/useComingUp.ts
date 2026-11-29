import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import {selectAllEventsByDate, selectEventsById} from '@/redux/events/selectors';
import {TDateKey} from '@/services/dateUtils';
import {getUpcomingDays} from '@/services/upcomingDays';

// The next days with events after the Viewed day (Upcoming): up to 3 days, ignoring the Calendar filter
export const useComingUp = (date: TDateKey) => {
  const eventsByDate = useSelector(selectAllEventsByDate);
  const eventsById = useSelector(selectEventsById);

  return useMemo(() => getUpcomingDays(date, eventsByDate, eventsById), [date, eventsByDate, eventsById]);
};
