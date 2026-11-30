import moment from 'moment';

import CalendarMix from '@/components/common/CalendarMix';
import {useEventsList} from '@/hooks/useEventsList';
import {getDayCellLabel} from '@/services/dateUtils';

import {TViewedDayCellProps} from './types';

// The Viewed day, the board's lit cell, expanded in place: display numeral, weekday, "Month YYYY" and a Today label.
// Selection is the cell's green frame, a raised fill and the numeral in the info colour, since it informs rather than
// acts (no entrance replay: the cell's wider width and frame already say which day opened, and the strip glides to it);
// today is the blue Today label beside it, in plain text too. The cell is a size container:
// below 15rem of content width (a tablet-width strip, or 1024px with the sidebar open) the text column takes the
// mobile pattern, short weekday and "Nov 2026" or "Today", instead of truncating "Thursday" beside the numeral.
const ViewedDayCell = ({date, isToday}: TViewedDayCellProps) => {
  const count = useEventsList(date)?.length ?? 0;
  const day = moment(date);

  return (
    <div className="@container relative flex w-full min-w-0 flex-col justify-between gap-2 bg-surface-raised px-2 py-2.5 outline-2 -outline-offset-2 outline-action md:px-5 md:py-3">
      <span className="sr-only">
        {getDayCellLabel(date, count)}
        {isToday && ', today'}, viewed day
      </span>

      <div aria-hidden className="animate-fade-in flex flex-col gap-1.5 md:flex-row md:items-end md:gap-4">
        {/* mobile: the strip is 112px high, so the weekday is set solid and the line under the numeral is only
            "Today" when it is today; the month is in Back to month and the sr-only label */}
        <span className="text-caption leading-none whitespace-nowrap md:hidden">{day.format('dddd')}</span>
        <time dateTime={date} className="font-headline text-numeral-s text-info md:text-numeral-l">
          {day.format('D')}
        </time>

        <div className="flex min-w-0 flex-col">
          <span className="truncate text-h4 max-md:hidden">
            <span className="@max-[15rem]:hidden">{day.format('dddd')}</span>
            <span className="@min-[15rem]:hidden">{day.format('ddd')}</span>
          </span>
          {isToday ? (
            <span className="text-caption text-info md:@min-[15rem]:hidden">Today</span>
          ) : (
            <span className="truncate text-para-s text-text-muted max-md:hidden md:@min-[15rem]:hidden">
              {day.format('MMM YYYY')}
            </span>
          )}
          <span className="truncate text-para-s text-text-muted max-md:hidden @max-[15rem]:hidden">
            {day.format('MMMM YYYY')}
          </span>
        </div>

        {isToday && (
          <span className="ml-auto self-start text-caption text-info max-md:hidden @max-[15rem]:hidden">Today</span>
        )}
      </div>

      <CalendarMix date={date} tall className="animate-fade-in max-md:hidden" />
    </div>
  );
};

export default ViewedDayCell;
