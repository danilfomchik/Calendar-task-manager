import {useId} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import {selectFullDate} from '@/redux/date/selectors';
import {clearActiveCalendars, toggleActiveCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectActiveCalendars, selectCalendarsList, selectCalendarsMap} from '@/redux/myCalendars/selectors';
import {TCalendarKey} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {NO_CALENDAR, NO_CALENDAR_COLOR, NO_CALENDAR_NAME} from '@/services/constants';
import {eventsNoun, getYearMonthKey} from '@/services/dateUtils';
import {cx} from '@/services/utils';

import ManageCalendarsLink from './ManageCalendarsLink';

const MyCalendarsList = () => {
  const dispatch = useAppDispatch();
  const calendarsList = useSelector(selectCalendarsList);
  const activeCalendars = useSelector(selectActiveCalendars);
  const calendarsMap = useSelector(selectCalendarsMap);
  const fullDate = useSelector(selectFullDate);

  const yearMonthKey = getYearMonthKey(fullDate);
  const currentCalendarsData = calendarsMap[yearMonthKey];
  const hasActiveCalendars = activeCalendars.length > 0;
  // "No calendar" is listed last while No-calendar events exist in any month, and while it is in the filter so it can
  // always be switched off
  const hasNoCalendarEntry =
    activeCalendars.includes(NO_CALENDAR) || Object.values(calendarsMap).some(month => !!month[NO_CALENDAR]);
  const entries = hasNoCalendarEntry
    ? [...calendarsList, {id: NO_CALENDAR, name: NO_CALENDAR_NAME, color: NO_CALENDAR_COLOR}]
    : calendarsList;

  const labelId = useId();

  const toggleCalendar = (key: TCalendarKey) => {
    dispatch(toggleActiveCalendar(key));
  };

  // The calendar filter: each row is a toggle button (aria-pressed), so it is announced as a filter switched on or
  // off rather than as a selected option. Pressed rows keep their raised fill, green left bar and ringed Calendar dot.
  return (
    <div className="px-4 py-5">
      <div className="flex items-center justify-between mb-2.5 min-h-5">
        <p id={labelId} className="text-caption text-text-faint">
          My calendars
          <span className="sr-only"> filter</span>
        </p>

        {hasActiveCalendars && (
          <button
            type="button"
            aria-label={`Clear calendar filter, ${activeCalendars.length} on`}
            onClick={() => dispatch(clearActiveCalendars())}
            className="group flex h-6 max-md:min-h-11 cursor-pointer items-center gap-1.5 border border-line-strong px-2 text-caption text-text-muted transition-colors hover:border-text-muted hover:text-text">
            <span className="flex items-center justify-center bg-surface-overlay px-1 py-px text-caption tabular-nums text-text">
              {activeCalendars.length}
            </span>
            Clear
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
              <path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      <ul role="group" aria-labelledby={labelId}>
        {entries.map(({id, name, color}) => {
          const isSelected = activeCalendars.includes(id);
          const count = currentCalendarsData?.[id];

          return (
            <li key={id}>
              <button
                type="button"
                aria-pressed={isSelected}
                className={cx(
                  'relative flex w-full min-h-11 md:min-h-9 items-center gap-2.5 px-2.5 text-left cursor-pointer transition-colors hover:bg-surface-raised select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action',
                  {
                    'bg-surface-raised before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-action':
                      isSelected,
                  },
                )}
                onClick={() => toggleCalendar(id)}>
                <CalendarDot color={color} isSelected={isSelected} />
                <span className={cx('text-para-m', isSelected ? 'text-text' : 'text-text-muted')}>{name}</span>

                {!!count && (
                  <span className="text-text-faint text-caption tabular-nums ml-auto">
                    {count}
                    <span className="sr-only"> {eventsNoun(count)} this month</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <ManageCalendarsLink />
    </div>
  );
};

export default MyCalendarsList;
