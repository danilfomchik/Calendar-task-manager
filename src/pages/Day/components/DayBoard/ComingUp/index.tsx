import {Link} from 'react-router';

import {NOTHING_COMING_UP_TEXT} from '@/pages/Day/components/DayBoard/constants';
import {getEventColor} from '@/services/calendars';
import {formatDay, formatEventsCount, getDayCellLabel, getDayPath} from '@/services/dateUtils';
import {calendarColorStyle} from '@/services/styles';

import DrawerBlock from '../DrawerBlock';
import {getRelativeLabel} from '../getRelativeLabel';
import {useComingUp} from '../useComingUp';
import {TComingUpProps} from './types';

// Upcoming as "Coming up": the next days with events after the Viewed day, one row each (day, how soon, the
// first events with their calendar squares); every row opens that day. Ignores the Calendar filter.
const ComingUp = ({date}: TComingUpProps) => {
  const days = useComingUp(date);

  return (
    <DrawerBlock title="Coming up">
      {days.length === 0 ? (
        <p className="text-para-s text-text-muted">{NOTHING_COMING_UP_TEXT}</p>
      ) : (
        <ol className="-mx-3 -mb-3">
          {days.map(day => {
            const relative = getRelativeLabel(day.date);

            return (
              <li key={day.date} className="border-b border-line">
                <Link
                  to={getDayPath(day.date)}
                  aria-label={`${getDayCellLabel(day.date, day.count)}: ${day.events.map(event => event.title).join(', ')}`}
                  className="group grid min-h-14 grid-cols-[minmax(6.5rem,max-content)_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-1 py-2 hover:bg-surface-raised focus-visible:-outline-offset-2 md:grid-cols-[minmax(8rem,max-content)_9rem_minmax(0,1fr)] md:px-2">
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
              </li>
            );
          })}
        </ol>
      )}
    </DrawerBlock>
  );
};

export default ComingUp;
