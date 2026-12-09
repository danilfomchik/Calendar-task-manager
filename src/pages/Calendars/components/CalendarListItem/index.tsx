import CalendarDot from '@/components/common/CalendarDot';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {useDisplayColor, usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import ReorderHandle from '@/pages/Calendars/components/ReorderHandle';
import {CALENDAR_PICK_ATTRIBUTE} from '@/pages/Calendars/constants';
import {CALENDAR_ROW_ATTRIBUTE} from '@/pages/Calendars/useCalendarReorder';
import {formatEventsIn} from '@/services/dateUtils';
import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TCalendarListItemProps} from './types';

// One calendar in the list: the drag handle, then a button that selects it for the hero and month grid beside the list
// (name, and its events in the shown month as a bare number; in the Calendars sheet a share bar under the name too).
// Hovering or focusing it brings its events forward on the grid. Editing happens in the hero, not here.
const CalendarListItem = ({
  calendar,
  monthCount,
  monthShare,
  isSelected,
  onSelect,
  reorder,
  onHover,
  surface = 'base',
}: TCalendarListItemProps) => {
  const {offsetY, isDragged, isDragging} = reorder;
  const {highlightedId} = usePreview();
  const {label} = useCalendarsMonth();
  const color = useDisplayColor(calendar.id, calendar.color);
  const isHighlighted = highlightedId === calendar.id;

  return (
    <li
      {...{[CALENDAR_ROW_ATTRIBUTE]: ''}}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      style={{
        ...calendarColorStyle(color),
        ...(offsetY ? {transform: `translateY(${offsetY}px)`} : undefined),
      }}
      className={cx(
        'relative flex items-center border-b border-line pr-1',
        'transition-colors duration-300 motion-reduce:transition-none',
        // picked: raised, with the green left rule of a pressed My calendars row (and of the current place in the
        // sidebar's navigation); a hovered row only lifts faintly (the button's hover), so the two never read alike.
        // In the Calendars sheet, on the raised surface, the picked row steps up to the overlay one
        isSelected && 'before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-action',
        surface === 'raised'
          ? isSelected
            ? 'bg-surface-overlay'
            : 'bg-surface-raised'
          : isSelected
            ? 'bg-surface-raised'
            : 'bg-surface-base',
        // just saved: outlined for a moment
        isHighlighted && 'outline outline-line-strong',
        isDragging && !isDragged && 'motion-safe:transition-transform motion-safe:duration-150',
        isDragged && 'z-10 bg-surface-raised outline outline-line-strong',
      )}>
      <ReorderHandle name={calendar.name} reorder={reorder} />
      <button
        type="button"
        aria-current={isSelected ? 'true' : undefined}
        {...{[CALENDAR_PICK_ATTRIBUTE]: calendar.id}}
        onClick={onSelect}
        className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 px-2 text-left transition-colors hover:bg-surface-raised/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action md:min-h-12">
        <CalendarDot color={color} isSelected={isSelected} className="size-3.5" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span
            title={calendar.name}
            className={cx('truncate text-para-m', isSelected ? 'text-text' : 'text-text-muted')}>
            {calendar.name}
          </span>
          {/* In the Calendars sheet, a share bar: the calendar's part of the month's events, the Month mix read row by
              row; nothing at zero. Decorative: the count beside it says the same */}
          {surface === 'raised' && monthShare > 0 && (
            <span aria-hidden className="h-0.5 bg-(--calendar-color)" style={{width: `${monthShare * 100}%`}} />
          )}
        </span>
        <span className="text-para-s text-text-faint tabular-nums">
          <span aria-hidden className={isSelected ? 'text-text' : 'text-text-muted'}>
            {monthCount}
          </span>
          <span className="sr-only">, {formatEventsIn(monthCount, `in ${label}`)}</span>
        </span>
      </button>
    </li>
  );
};

export default CalendarListItem;
