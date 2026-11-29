import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import {useEventsList} from '@/hooks/useEventsList';
import {TEvent} from '@/redux/events/types';
import {isEventDimmed} from '@/redux/myCalendars/helpers';
import {selectActiveCalendars} from '@/redux/myCalendars/selectors';
import {TDateKey} from '@/services/dateUtils';

export type TBoardEvent = {event: TEvent; isDimmed: boolean};

// The Viewed day's events in stored order, each with whether the Calendar filter dims it
// (a Dimmed event stays on the board, it is never hidden)
export const useBoardEvents = (date: TDateKey): TBoardEvent[] => {
  const events = useEventsList(date);
  const activeCalendars = useSelector(selectActiveCalendars);

  return useMemo(
    () =>
      (events ?? []).map(event => ({
        event,
        isDimmed: isEventDimmed(activeCalendars, event.eventCalendar),
      })),
    [events, activeCalendars],
  );
};
