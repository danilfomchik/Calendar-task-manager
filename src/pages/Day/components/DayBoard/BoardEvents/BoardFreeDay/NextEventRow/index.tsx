import moment from 'moment';
import {Link} from 'react-router';

import ArrowRight from '@/components/ui/icons/ArrowRight';
import BoardRowCap from '@/pages/Day/components/DayBoard/BoardEvents/BoardRowCap';
import BoardRowText from '@/pages/Day/components/DayBoard/BoardEvents/BoardRowText';
import {getRelativeWhen} from '@/pages/Day/components/DayBoard/getRelativeWhen';
import {getEventColor} from '@/services/calendars';
import {formatDay, getDayPath} from '@/services/dateUtils';
import {BOARD_ROW_CLASS} from '@/services/dayBoardRowClasses';
import {formatEventCaption} from '@/services/eventUtils';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TNextEventRowProps} from './types';

// The Next event as one board row: the sunken cap holds its date (month over the day's numeral, as a Week strip cell)
// over its calendar's bar, then the title over "Calendar · Tomorrow" ("Next day" seen from any day but today, see
// getRelativeWhen) and "+N more" when its day holds other events, and an arrow, since the row opens that day rather
// than editing the event.
const NextEventRow = ({event, moreCount, viewedDate}: TNextEventRowProps) => {
  const day = moment(event.date);
  const more = moreCount > 0 ? `+${moreCount} more` : null;

  return (
    <Link
      to={getDayPath(event.date)}
      aria-label={`Next event: ${event.title}${moreCount > 0 ? ` and ${moreCount} more` : ''}, ${formatDay(day)}. Open that day`}
      style={calendarColorStyle(getEventColor(event))}
      className={cx(
        BOARD_ROW_CLASS,
        'group transition-colors hover:bg-surface-raised focus-visible:-outline-offset-2 motion-reduce:transition-none',
      )}>
      <BoardRowCap
        className="items-end justify-between gap-1 pt-2 transition-colors group-hover:bg-surface-raised"
        barClassName="bg-(--calendar-color)">
        <span className="text-caption text-text-muted">{day.format('MMM')}</span>
        <span className="text-h3 font-headline transition-colors group-hover:text-action">{day.format('D')}</span>
      </BoardRowCap>
      <BoardRowText
        title={event.title}
        caption={[formatEventCaption(event.eventCalendar, getRelativeWhen(event.date, viewedDate)), more]
          .filter(Boolean)
          .join(' · ')}
        isDecorative
      />
      <span aria-hidden className="flex shrink-0 items-center pr-3 pl-2 md:pr-4">
        <ArrowRight
          size="size-4"
          className="size-4 text-text-muted transition-[color,translate] duration-300 ease-out group-hover:text-action group-focus-visible:text-action motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
};

export default NextEventRow;
