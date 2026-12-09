import CalendarDot from '@/components/common/CalendarDot';
import {getCalendarColor, getCalendarName, toEventCalendar} from '@/services/calendars';

import {TCalendarOptionLabelProps} from './types';

// A calendar dropdown's option (the event form's calendar field, the Delete calendar dialog's move target): the
// Calendar dot (ink for No calendar) and the name
const CalendarOptionLabel = ({calendars, option}: TCalendarOptionLabelProps) => {
  const calendarId = toEventCalendar(option);

  return (
    <span className="flex w-full min-w-0 items-center gap-2">
      <CalendarDot color={getCalendarColor(calendars, calendarId)} />
      <span className="truncate">{getCalendarName(calendars, calendarId)}</span>
    </span>
  );
};

export default CalendarOptionLabel;
