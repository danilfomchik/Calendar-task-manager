import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TCalendarDotProps} from './types';

// Calendar dot: the small round mark in a calendar's colour that stands for the calendar itself (GLOSSARY.md). Round is
// reserved for calendars; an event is an EventSquare. Decorative: its row or label already names the calendar.
const CalendarDot = ({color, isSelected = false, className}: TCalendarDotProps) => (
  <span
    aria-hidden
    style={calendarColorStyle(color)}
    className={cx(
      'block size-2 shrink-0 rounded-full bg-(--calendar-color)',
      isSelected && 'shadow-[0_0_0_2px_var(--color-surface-raised),0_0_0_3px_var(--calendar-color)]',
      className,
    )}
  />
);

export default CalendarDot;
