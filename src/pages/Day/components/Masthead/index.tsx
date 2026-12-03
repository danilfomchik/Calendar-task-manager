import {useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router';

import SidebarToggle from '@/components/common/SidebarToggle';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {getWeekDates, getWeekMonths} from '@/pages/Day/helpers';
import {requestToday} from '@/redux/date/dateSlice';
import {selectIsSidebarOpen} from '@/redux/sidebar/selectors';
import {useAppDispatch} from '@/redux/store';
import {TDirection, getDayPath, getTodayKey, shiftDay} from '@/services/dateUtils';
import {HAIRLINE_CONTROL_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import WeekStrip from '../WeekStrip';
import AddEventDayButton from './AddEventDayButton';
import BackToMonth from './BackToMonth';
import BackToViewedWeek from './BackToViewedWeek';
import {TMastheadProps} from './types';

// Day page masthead: controls row (Home's header classes, but 72px from md instead of 88px: it holds only three 40px
// controls, and the Week strip below is the hero) above the Week strip
const Masthead = ({date}: TMastheadProps) => {
  const isSidebarOpen = useSelector(selectIsSidebarOpen);
  const isMobile = useMediaQuery({size: 'sm', direction: 'to'});
  // mobile Week strip swipe: weeks away from the Viewed day's week
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [offsetDate, setOffsetDate] = useState(date);

  // a new Viewed day (tapping a day, any navigation) re-centres the strip on its week
  if (offsetDate !== date) {
    setOffsetDate(date);
    setSwipeOffset(0);
  }

  const weekOffset = swipeOffset;
  const isBrowsing = weekOffset !== 0;
  const shownMonths = getWeekMonths(getWeekDates(shiftDay(date, weekOffset * 7)));
  // as Home's Today: nothing to return to while today is the Viewed day and its week is shown. aria-disabled rather
  // than disabled, so the button keeps keyboard focus after the click that brought the page to today
  const isAtToday = date === getTodayKey() && weekOffset === 0;
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleToday = () => {
    setSwipeOffset(0);
    dispatch(requestToday());
    navigate(getDayPath(getTodayKey()));
  };

  const handleSwipe = (direction: TDirection) => setSwipeOffset(offset => offset + direction);

  // Back to {day} removes itself (and on phones brings Back to month back in its place), so focus would drop to the
  // page: hand it to Back to month, the row's back control again, once it is rendered
  const backToMonthRef = useRef<HTMLButtonElement>(null);
  const handleBackToViewedWeek = () => {
    flushSync(() => setSwipeOffset(0));
    backToMonthRef.current?.focus({preventScroll: true});
  };

  return (
    <header className="shrink-0">
      <div
        className={cx('flex h-16 items-center gap-2 border-b border-line px-3 md:h-18 md:gap-0 md:px-6', {
          'md:gap-5': !isSidebarOpen,
        })}>
        <SidebarToggle className={cx({'md:hidden': isSidebarOpen})} />

        <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-4">
          {/* on phones a browsed week swaps Back to month for Back to {day}, so there is one back arrow at a time, and
              names the month(s) it falls in, since its cells show only weekdays and numerals */}
          <BackToMonth date={date} buttonRef={backToMonthRef} className={cx({'max-md:hidden': isBrowsing})} />

          {isBrowsing && (
            <>
              <BackToViewedWeek date={date} onClick={handleBackToViewedWeek} />
              {/* the months over the year, so a week across a month end ("Nov–Dec") still fits beside Today */}
              <p className="flex min-w-0 flex-col leading-tight md:hidden">
                <span className="truncate text-para-s font-semibold text-text">{shownMonths.months}</span>
                <span className="truncate text-caption text-text-muted tabular-nums">{shownMonths.year}</span>
              </p>
            </>
          )}

          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <button
              type="button"
              aria-disabled={isAtToday || undefined}
              onClick={isAtToday ? undefined : handleToday}
              className={cx(
                HAIRLINE_CONTROL_CLASS,
                // while the strip is browsed on a very narrow phone, Back to {day} takes Today's room
                {'max-[380px]:hidden': isBrowsing},
                // at today it reads as the current state, not as a paler button: no frame (the border goes
                // transparent, so the size holds), faint text and today's blue mark before the word
                'shrink-0 aria-disabled:cursor-default aria-disabled:border-transparent aria-disabled:text-text-faint aria-disabled:hover:border-transparent aria-disabled:hover:text-text-faint',
              )}>
              {isAtToday && <span aria-hidden className="size-1.5 shrink-0 bg-info" />}
              Today
            </button>
            <div className="max-md:hidden">
              <AddEventDayButton date={date} />
            </div>
            <div className="md:hidden">
              <AddEventDayButton date={date} compact />
            </div>
          </div>
        </div>
      </div>

      <WeekStrip
        date={date}
        weekOffset={weekOffset}
        onStep={handleSwipe}
        onSwipe={isMobile ? handleSwipe : undefined}
      />
    </header>
  );
};

export default Masthead;
