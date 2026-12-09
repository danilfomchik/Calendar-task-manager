import {memo} from 'react';

import EventSquaresList from '@/components/common/EventSquaresList';
import {useEventsList} from '@/hooks/useEventsList';
import {useAgendaPanelActions} from '@/pages/Main/AgendaPanelContext';
import {DAY_LONG_FORMAT, formatDate, formatEventsCount, getDate} from '@/services/dateUtils';
import {OUTSIDE_MONTH_HATCH_CLASS, PHONE_DAY_CELL_CLASS, phoneDayNumeralClass} from '@/services/styles';
import {cx} from '@/services/utils';

import DayEventsList from './DayEventsList';
import {TDayProps} from './types';

// Screen size, selection, today and the Visible month come in as plain props from MonthGrid (computed once for the
// grid), so memo holds: selecting a day re-renders only the cells whose state changed, not all 42
const Day = ({date, isTabStop, isSelected, isToday, isOutsideMonth, isMobileScreen, isCompact}: TDayProps) => {
  const {openFor} = useAgendaPanelActions();

  const events = useEventsList(date) || [];
  const hasEvents = events.length > 0;

  // Selects the tapped / clicked day on every screen size (the Agenda panel shows it from md, the Bottom sheet below)
  const handleDayClick = () => openFor(date);

  return (
    // a gridcell of the Month grid; its numeral button is the focusable part. Selection is the gridcell's
    // aria-selected (the ARIA grid pattern), not a pressed state on the button
    <div
      role="gridcell"
      aria-selected={isSelected}
      onClick={handleDayClick}
      className={cx(
        'group @container relative flex min-h-0 min-w-0 cursor-default flex-col transition-colors',
        // below md the shared phone day (the Calendars page's grid uses it too); from md a ruled cell
        isMobileScreen ? PHONE_DAY_CELL_CLASS : 'gap-1 border-r border-b border-line p-1.5',
        {
          // a neighbouring month's day: hatched, so its row never reads as the Visible month
          [OUTSIDE_MONTH_HATCH_CLASS]: isOutsideMonth,
          'md:hover:bg-surface-raised': true,
          // Selection is the cell's green frame alone; today is the numeral's blue fill alone. Each mark has its own
          // element, so a selected today is frame plus fill, never two marks on the numeral (the mini calendar
          // follows the same split)
          'z-10 outline-2 -outline-offset-2 outline-action': isSelected,
          // a narrow desktop cell (tablet, or a small screen with the Agenda panel open): 4px at the sides gives the
          // bars more width
          'md:px-1': isCompact,
        },
      )}>
      <div className="flex items-center md:h-7 shrink-0">
        {/* The numeral carries the day's weight: bold full-strength text on a day with events, regular muted text on an
            empty one (so free days recede), faint for a neighbouring month's day. One tab stop for the whole grid on
            every screen size (MonthGrid moves it with the arrows); tabIndex never affects taps. */}
        <button
          type="button"
          data-day={date}
          tabIndex={isTabStop ? 0 : -1}
          aria-current={isToday ? 'date' : undefined}
          aria-label={`${formatDate(getDate(date), DAY_LONG_FORMAT)}, ${formatEventsCount(events.length)}`}
          onClick={e => {
            e.stopPropagation();
            handleDayClick();
          }}
          className={cx(
            'cursor-pointer',
            phoneDayNumeralClass({isToday, isOutsideMonth, hasEvents}),
            // from md the numeral steps up to H4 in a 28px square
            {'h-7 min-w-7 text-h4': !isMobileScreen},
          )}>
          <time dateTime={date}>{formatDate(getDate(date), 'D')}</time>
        </button>
      </div>

      {isMobileScreen ? (
        <EventSquaresList events={events} />
      ) : isCompact ? (
        // a narrow desktop cell (md to about 1100px with the Agenda panel open): one calendar-coloured bar per event
        // instead of chips cut to a few letters, with "+N" in the numeral row as for chips; the Agenda panel lists the
        // selected day's events by name
        <DayEventsList variant="bars" date={date} events={events} className={cx({'opacity-60': isOutsideMonth})} />
      ) : (
        // the chips and "+N more" are the day's load: no separate gauge or wash (the Agenda panel's Calendar mix
        // breaks the selected day down by calendar)
        <DayEventsList date={date} events={events} className={cx({'opacity-60': isOutsideMonth})} />
      )}
    </div>
  );
};

export default memo(Day);
