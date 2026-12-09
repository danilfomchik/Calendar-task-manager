import moment from 'moment';
import {Link} from 'react-router';

import CalendarMix from '@/components/common/CalendarMix';
import {useEventsList} from '@/hooks/useEventsList';
import {getDayCellLabel, getDayPath} from '@/services/dateUtils';
import {cx} from '@/services/utils';

import {TDayCellProps} from './types';

// Compact Week strip cell, a cell of the board: weekday label, numeral in the Headline face and the day's Calendar mix;
// clicking opens that day
const DayCell = ({date, offset, isToday, isPast}: TDayCellProps) => {
  const count = useEventsList(date)?.length ?? 0;
  const day = moment(date);
  const isWeekend = day.isoWeekday() >= 6;
  const hint = offset === -1 ? 'Previous' : offset === 1 ? 'Next' : null;
  const label = `${getDayCellLabel(date, count)}${isToday ? ', today' : ''}`;

  return (
    <Link
      to={getDayPath(date)}
      aria-label={label}
      className={cx(
        'group flex w-full min-w-0 flex-col justify-between gap-1 px-1.5 py-2.5 transition-colors hover:bg-surface-raised focus-visible:-outline-offset-2 active:bg-surface-raised max-md:items-center md:gap-2 md:px-3 md:py-3',
        isWeekend && 'bg-surface-sunken',
        'text-text-muted',
      )}>
      <span className="flex w-full items-baseline justify-center gap-1 text-caption md:justify-between">
        <span className="md:hidden">{day.format('dd')}</span>
        <span className="max-md:hidden">{day.format('ddd')}</span>
        {isToday ? (
          <span className="text-info max-md:hidden">Today</span>
        ) : (
          hint && (
            <span className="text-info opacity-0 transition-opacity group-hover:opacity-100 max-md:hidden">{hint}</span>
          )
        )}
      </span>
      {/* as Home's Month grid: the numeral carries the day's load (full-strength heavy figure on a day with events,
          lighter on an empty one, faint before today; the weekday label stays muted), and today is the numeral's blue fill (a shape, not colour alone) */}
      <span
        className={cx(
          'self-center px-1 text-figure font-headline tabular-nums transition-colors md:-ml-1 md:self-start',
          isToday
            ? 'bg-info text-info-ink'
            : cx(
                'group-hover:text-text',
                count > 0 && !isPast ? 'text-text' : 'font-medium',
                isPast && 'text-text-faint',
              ),
        )}>
        {day.format('D')}
      </span>

      {/* self-stretch: the mobile cell centres its items, which would leave the bar with no width */}
      <CalendarMix date={date} isPast={isPast} className="self-stretch" />
    </Link>
  );
};

export default DayCell;
