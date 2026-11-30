import {Link} from 'react-router';

import {getEventColor} from '@/services/calendars';
import {formatDay, formatEventsCount, getDayCellLabel, getDayPath} from '@/services/dateUtils';
import {calendarColorStyle} from '@/services/styles';

import {getRelativeLabel} from '../getRelativeLabel';
import {TUpcomingDayRowProps} from './types';

// One upcoming day as a row: the compact date, how soon with its events total (from md), and its first events with
// their calendar squares; the row opens that day. Coming up's rows, and the free day's After that on the board.
const UpcomingDayRow = ({day}: TUpcomingDayRowProps) => {
  const relative = getRelativeLabel(day.date);

  return (
    <Link
      to={getDayPath(day.date)}
      aria-label={`${getDayCellLabel(day.date, day.count)}: ${day.events.map(event => event.title).join(', ')}`}
      className="group grid min-h-14 grid-cols-[minmax(6.5rem,max-content)_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-3 py-2 hover:bg-surface-raised focus-visible:-outline-offset-2 md:grid-cols-[minmax(8rem,max-content)_9rem_minmax(0,1fr)]">
      <span aria-hidden className="text-h3 font-headline whitespace-nowrap group-hover:text-action">
        {formatDay(day.date, 'compact')}
      </span>
      <span aria-hidden className="text-caption text-text-muted max-md:hidden">
        {relative ? `${relative} · ` : ''}
        {formatEventsCount(day.count)}
      </span>
      <span aria-hidden className="flex min-w-0 flex-col gap-0.5">
        {day.events.map(event => (
          <span
            key={event.id}
            style={calendarColorStyle(getEventColor(event))}
            className="flex min-w-0 items-center gap-2 text-para-s text-text-muted">
            <span className="size-2 shrink-0 bg-(--calendar-color)" />
            <span className="truncate">{event.title}</span>
          </span>
        ))}
      </span>
    </Link>
  );
};

export default UpcomingDayRow;
