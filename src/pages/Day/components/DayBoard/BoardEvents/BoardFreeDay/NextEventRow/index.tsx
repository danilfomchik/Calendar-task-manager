import moment from 'moment';
import {Link} from 'react-router';

import EventRowCap from '@/components/common/EventRowCap';
import EventRowText from '@/components/common/EventRowText';
import ArrowRight from '@/components/ui/icons/ArrowRight';
import {useCalendarLookup} from '@/hooks/useCalendarLookup';
import {getRelativeWhen} from '@/pages/Day/components/DayBoard/getRelativeWhen';
import {formatDay, getDayPath} from '@/services/dateUtils';
import {EVENT_ROW_CAP_STACK_CLASS, EVENT_ROW_CLASS, EVENT_ROW_CONTROL_CLASS} from '@/services/eventRowClasses';
import {formatEventCaption} from '@/services/eventUtils';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TNextEventRowProps} from './types';

// The Next event as one board row: the sunken cap holds its date (month over the day's numeral, as a Week strip cell)
// over its calendar's bar, then the title over "Calendar · Tomorrow" ("Next day" seen from any day but today, see
// getRelativeWhen) and "+N more" when its day holds other events, and an arrow, since the row opens that day rather
// than editing the event.
const NextEventRow = ({event, moreCount, viewedDate}: TNextEventRowProps) => {
  const {colorOf, nameOf} = useCalendarLookup();
  const day = moment(event.date);
  const more = moreCount > 0 ? `+${moreCount} more` : null;

  return (
    <Link
      to={getDayPath(event.date)}
      aria-label={`Next event: ${event.title}${moreCount > 0 ? ` and ${moreCount} more` : ''}, ${formatDay(day)}. Open that day`}
      style={calendarColorStyle(colorOf(event))}
      className={cx(EVENT_ROW_CLASS, EVENT_ROW_CONTROL_CLASS, 'hover:bg-surface-raised motion-reduce:transition-none')}>
      <EventRowCap
        // a tighter cap than EventRow's: it holds two lines, the month over the day
        className={cx(EVENT_ROW_CAP_STACK_CLASS, 'gap-1 pt-2 group-hover:bg-surface-raised')}
        barClassName="bg-(--calendar-color)">
        <span className="text-caption text-text-muted">{day.format('MMM')}</span>
        <span className="text-h3 font-headline transition-colors group-hover:text-action">{day.format('D')}</span>
      </EventRowCap>
      <EventRowText
        title={event.title}
        caption={[formatEventCaption(nameOf(event), getRelativeWhen(event.date, viewedDate)), more]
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
