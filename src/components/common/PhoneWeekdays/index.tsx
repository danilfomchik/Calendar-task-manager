import {getWeekDaysMin} from '@/services/dateUtils';

// The phone month grid's weekday labels, still above the sliding days: two letters from the locale (Mo Tu We), since
// single initials repeat (T T, S S). Home below md and the Calendars page below lg.
const PhoneWeekdays = () => (
  <div aria-hidden className="grid w-full shrink-0 grid-cols-7 py-1.5 text-center text-caption text-text-faint">
    {getWeekDaysMin().map(weekday => (
      <span key={weekday}>{weekday}</span>
    ))}
  </div>
);

export default PhoneWeekdays;
