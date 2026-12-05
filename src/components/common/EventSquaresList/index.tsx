import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import {countEventsByCalendar, isCalendarDimmed} from '@/redux/myCalendars/helpers';
import {selectActiveCalendars, selectCalendarsList} from '@/redux/myCalendars/selectors';
import {cx} from '@/services/utils';

import EventSquaresListItem from './EventSquaresListItem';
import {TEventSquaresListProps} from './types';

const MAX_SQUARES = 4;

// The mobile day cell's Calendar mix: one Event square per calendar that has events that day, in the calendars' own
// order (the same order as the sidebar and the Calendar mix bar) with No-calendar events' ink square last, so a week reads as columns of comparable marks. A `+`
// follows when more calendars than MAX_SQUARES have events. Hollow for a calendar the Calendar filter leaves out.
const EventSquaresList = ({events, className}: TEventSquaresListProps) => {
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsList = useSelector(selectCalendarsList);

  const calendars = useMemo(() => countEventsByCalendar(events, calendarsList), [events, calendarsList]);

  return (
    <div className={cx('w-full flex justify-center items-center gap-1 h-2', className)}>
      {calendars.slice(0, MAX_SQUARES).map(calendar => (
        <EventSquaresListItem
          key={calendar.id}
          color={calendar.color}
          isDimmed={isCalendarDimmed(activeCalendars, calendar.id)}
        />
      ))}

      {calendars.length > MAX_SQUARES && <span className="text-caption leading-none text-text-muted">+</span>}
    </div>
  );
};

export default EventSquaresList;
