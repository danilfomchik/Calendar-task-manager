import CalendarDot from '@/components/common/CalendarDot';
import {NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from '@/services/constants';
import {formatEventsCount} from '@/services/dateUtils';

import {TNoCalendarRowProps} from './types';

// The read-only "No calendar" row that closes the list while No-calendar events exist, so the user can see where
// events moved to No calendar went. "No calendar" is not a calendar: no swatch, no rename. Its dot is solid ink.
const NoCalendarRow = ({count}: TNoCalendarRowProps) => (
  <li className="flex min-h-14 items-center gap-2 border-b border-line pr-3 pl-13 md:min-h-12 md:pl-9">
    <span className="flex size-11 shrink-0 items-center justify-center md:size-9">
      <CalendarDot color={NO_CALENDAR_COLOR} className="size-3" />
    </span>
    <span className="min-w-0 flex-1 truncate px-2 text-para-m text-text-muted">{NO_CALENDAR_NAME}</span>
    <span className="shrink-0 text-caption text-text-faint tabular-nums">{formatEventsCount(count)}</span>
    {/* the calendar rows' delete slot, left empty so the counts line up: No calendar can't be deleted */}
    <span aria-hidden className="size-11 shrink-0 md:size-9" />
  </li>
);

export default NoCalendarRow;
