import {useMemo} from 'react';
import {useSelector} from 'react-redux';

import {useEventsList} from '@/hooks/useEventsList';
import {countEventsByCalendar, isCalendarDimmed} from '@/redux/myCalendars/helpers';
import {selectActiveCalendars, selectCalendarsList} from '@/redux/myCalendars/selectors';
import {calendarBarClass, calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TCalendarMixProps} from './types';

// Calendar mix: the selected day's events split by calendar, as one bar with a segment per calendar sized by its
// count; No-calendar events take one segment of their own in solid ink, always last. Counts ignore the Calendar filter; a filtered-out calendar stays in the bar, hatched instead of filled, so
// filtering never changes the shape of the day. An empty day has no mix: an empty box at the bar's height keeps its
// place, so nothing below moves (the numeral and the events total already say the day is free). `isPast` greys the
// segments (a compact Week strip day before today); `tall` is the Viewed day's thicker bar. Decorative: the events list
// below names every event's calendar.
const CalendarMix = ({date, isPast = false, tall = false, className}: TCalendarMixProps) => {
  const events = useEventsList(date);
  const calendarsList = useSelector(selectCalendarsList);
  const activeCalendars = useSelector(selectActiveCalendars);

  const segments = useMemo(
    () =>
      countEventsByCalendar(events, calendarsList).map(segment => ({
        ...segment,
        isDimmed: isCalendarDimmed(activeCalendars, segment.id),
      })),
    [calendarsList, activeCalendars, events],
  );

  const mixHeight = tall ? 'h-1.5' : 'h-0.75';

  if (segments.length === 0) {
    return <div aria-hidden className={cx(mixHeight, className)} />;
  }

  return (
    <div aria-hidden className={cx('flex gap-0.5', mixHeight, className)}>
      {segments.map(segment => (
        <span
          key={segment.id}
          style={{...calendarColorStyle(segment.color), flexGrow: segment.count}}
          className={cx('basis-0', isPast ? 'bg-line-strong' : calendarBarClass(segment.isDimmed))}
        />
      ))}
    </div>
  );
};

export default CalendarMix;
