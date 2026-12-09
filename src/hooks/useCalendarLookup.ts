import {useCallback} from 'react';
import {useSelector} from 'react-redux';

import {TEvent} from '@/redux/events/types';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {getCalendarColor, getCalendarName} from '@/services/calendars';

type TEventCalendarRef = Pick<TEvent, 'eventCalendar'>;

// Resolves events' calendars from the calendar list in state: `colorOf` gives the colour their marks are drawn in
// (solid ink for a No-calendar event), `nameOf` the calendar's name ("No calendar" for a No-calendar event)
export const useCalendarLookup = () => {
  const calendars = useSelector(selectCalendarsList);

  const colorOf = useCallback(
    (event: TEventCalendarRef) => getCalendarColor(calendars, event.eventCalendar),
    [calendars],
  );
  const nameOf = useCallback(
    (event: TEventCalendarRef) => getCalendarName(calendars, event.eventCalendar),
    [calendars],
  );

  return {colorOf, nameOf};
};
