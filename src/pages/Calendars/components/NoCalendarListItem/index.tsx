import CalendarDot from '@/components/common/CalendarDot';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {CALENDAR_ROW_LINE_CLASS, NO_HANDLE_INDENT_CLASS} from '@/pages/Calendars/constants';
import {NO_CALENDAR_ENTRY} from '@/services/constants';
import {formatEventsIn} from '@/services/dateUtils';
import {cx} from '@/services/utils';

import {TNoCalendarListItemProps} from './types';

// "No calendar" at the end of the list while events without a calendar exist: its solid ink Calendar dot (as in My
// calendars and every No-calendar mark, GLOSSARY.md; hollow means Dimmed), then the name and a count, with no handle or
// selection, as it can't be renamed, recoloured, reordered or deleted.
const NoCalendarListItem = ({monthCount}: TNoCalendarListItemProps) => {
  const {label} = useCalendarsMonth();

  return (
    <li
      className={cx(
        CALENDAR_ROW_LINE_CLASS,
        NO_HANDLE_INDENT_CLASS,
        'gap-3 border-b border-line text-para-m text-text-muted',
      )}>
      <CalendarDot color={NO_CALENDAR_ENTRY.color} className="size-3.5" />
      <span className="min-w-0 flex-1 truncate">{NO_CALENDAR_ENTRY.name}</span>
      <span className="text-para-s tabular-nums">
        <span aria-hidden>{monthCount}</span>
        <span className="sr-only">, {formatEventsIn(monthCount, `in ${label}`)}</span>
      </span>
    </li>
  );
};

export default NoCalendarListItem;
