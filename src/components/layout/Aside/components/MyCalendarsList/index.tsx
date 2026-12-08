import moment from 'moment';
import {useId} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import MonthMix from '@/components/common/MonthMix';
import {selectFullDate} from '@/redux/date/selectors';
import {clearActiveCalendars, toggleActiveCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectActiveCalendars, selectCalendarsList, selectCalendarsMap} from '@/redux/myCalendars/selectors';
import {TCalendarKey} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {NO_CALENDAR, NO_CALENDAR_ENTRY} from '@/services/constants';
import {formatEventsIn, getTodayKey, getYearMonthKey} from '@/services/dateUtils';
import {cx} from '@/services/utils';

const MyCalendarsList = () => {
  const dispatch = useAppDispatch();
  const calendarsList = useSelector(selectCalendarsList);
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsMap = useSelector(selectCalendarsMap);
  const fullDate = useSelector(selectFullDate);

  const yearMonthKey = getYearMonthKey(fullDate);
  // the count is the month the Home page shows; it reads "this month" only while that is the current month
  const isCurrentMonth = yearMonthKey === getYearMonthKey(getTodayKey());
  const monthName = moment(fullDate).format('MMM');
  const currentCalendarsData = calendarsMap[yearMonthKey];
  const hasActiveCalendars = activeCalendars.length > 0;
  // "No calendar" is listed last while No-calendar events exist in any month, and while it is in the filter so it can
  // always be switched off
  const hasNoCalendarEntry =
    activeCalendars.includes(NO_CALENDAR) || Object.values(calendarsMap).some(month => !!month[NO_CALENDAR]);
  const entries = hasNoCalendarEntry ? [...calendarsList, NO_CALENDAR_ENTRY] : calendarsList;

  const labelId = useId();
  // "this month", or "in February" (screen-reader text for the counts)
  const inMonth = isCurrentMonth ? 'this month' : `in ${moment(fullDate).format('MMMM')}`;
  const totalCount = entries.reduce((sum, {id}) => sum + (currentCalendarsData?.[id] ?? 0), 0);

  const toggleCalendar = (key: TCalendarKey) => {
    dispatch(toggleActiveCalendar(key));
  };

  // The calendar filter: each row is a toggle button (aria-pressed), so it is announced as a filter switched on or
  // off rather than as a selected option. Pressed rows keep their raised fill, green left bar and ringed Calendar dot.
  return (
    <div className="px-4 py-5">
      {/* One line, filtered or not: Clear is a bare text control as tall as the heading (its 44px touch area reaches
          past it invisibly), so switching a calendar on neither wraps the heading nor moves the list */}
      <div className="mb-2.5 flex h-5 items-center justify-between gap-2">
        <p id={labelId} className="min-w-0 truncate text-caption text-text-faint">
          My calendars
          <span className="sr-only"> filter</span> · {isCurrentMonth ? 'this month' : monthName}
        </p>

        {hasActiveCalendars && (
          <button
            type="button"
            aria-label={`Clear calendar filter, ${activeCalendars.length} on`}
            onClick={() => dispatch(clearActiveCalendars())}
            className="relative flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap text-caption text-text-muted transition-colors before:absolute before:-inset-x-2 before:-inset-y-3 before:content-[''] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
            <span className="min-w-4 bg-surface-overlay px-1 text-center tabular-nums text-text">
              {activeCalendars.length}
            </span>
            <span className="underline decoration-line-strong underline-offset-4">Clear</span>
          </button>
        )}
      </div>

      {/* the Month mix, as wide as the entries under it: every entry states its own count, so the bar only adds the
          picture */}
      <MonthMix
        entries={entries}
        counts={currentCalendarsData ?? {}}
        title={totalCount ? formatEventsIn(totalCount, inMonth) : undefined}
        className="mb-3 h-2 gap-px"
      />

      {/* Capped at about eight entries: with many calendars the list scrolls inside its block, so the heading, Clear
          and the Month mix stay in view instead of the whole sidebar scrolling */}
      <div
        role="group"
        aria-labelledby={labelId}
        className="max-h-72 overflow-y-auto overscroll-contain [scrollbar-color:var(--color-line-strong)_transparent] scrollbar-thin">
        <ul>
          {entries.map(({id, name, color}) => {
            const isSelected = activeCalendars.includes(id);
            const count = currentCalendarsData?.[id] ?? 0;

            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  className={cx(
                    'relative flex w-full min-h-11 lg:min-h-9 items-center gap-2.5 px-2.5 text-left cursor-pointer transition-colors hover:bg-surface-raised select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action',
                    {
                      'bg-surface-raised before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-action':
                        isSelected,
                    },
                  )}
                  onClick={() => toggleCalendar(id)}>
                  <CalendarDot color={color} isSelected={isSelected} className="size-3" />
                  <span className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                    <span className={cx('truncate text-para-m', isSelected ? 'text-text' : 'text-text-muted')}>
                      {name}
                    </span>
                  </span>

                  {/* the count: a bare number, zero included, as in the Calendars page list; the heading names the
                        month, and screen readers hear it in full ("2 events this month") */}
                  <span className="ml-auto shrink-0 text-right text-text-faint text-caption tabular-nums">
                    <span aria-hidden>{count}</span>
                    <span className="sr-only">, {formatEventsIn(count, inMonth)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default MyCalendarsList;
