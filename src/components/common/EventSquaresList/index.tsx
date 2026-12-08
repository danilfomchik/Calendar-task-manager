import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import EventSquaresRow from '@/components/common/EventSquaresRow';
import {countEventsByCalendar, isCalendarDimmed} from '@/redux/myCalendars/helpers';
import {selectActiveCalendars, selectCalendarsList} from '@/redux/myCalendars/selectors';

import {TEventSquaresListProps} from './types';

// The mobile day cell's Calendar mix on Home: a day's events as one square per calendar (EventSquaresRow), hollow for a
// calendar the Calendar filter leaves out
const EventSquaresList = ({events, className}: TEventSquaresListProps) => {
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsList = useSelector(selectCalendarsList);

  const squares = useMemo(
    () =>
      countEventsByCalendar(events, calendarsList).map(({id, color}) => ({
        id,
        color,
        isDimmed: isCalendarDimmed(activeCalendars, id),
      })),
    [events, calendarsList, activeCalendars],
  );

  return <EventSquaresRow squares={squares} className={className} />;
};

export default EventSquaresList;
