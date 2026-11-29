import {useState} from 'react';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router';

import SidebarToggle from '@/components/common/SidebarToggle';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {requestToday} from '@/redux/date/dateSlice';
import {selectIsSidebarOpen} from '@/redux/sidebar/selectors';
import {useAppDispatch} from '@/redux/store';
import {TDirection, getDayPath, getTodayKey} from '@/services/dateUtils';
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

  return (
    <header className="shrink-0">
      <div
        className={cx('flex h-16 items-center gap-2 border-b border-line px-3 md:h-18 md:gap-0 md:px-6', {
          'md:gap-5': !isSidebarOpen,
        })}>
        <SidebarToggle className={cx({'md:hidden': isSidebarOpen})} />

        <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-4">
          <BackToMonth date={date} compact={weekOffset !== 0} />

          {weekOffset !== 0 && (
            <BackToViewedWeek date={date} onClick={() => setSwipeOffset(0)} className="max-md:ml-auto" />
          )}

          <div className={cx('flex items-center gap-2 md:ml-auto md:gap-3', {'max-md:ml-auto': weekOffset === 0})}>
            <button
              type="button"
              aria-disabled={isAtToday || undefined}
              onClick={isAtToday ? undefined : handleToday}
              className={cx(
                HAIRLINE_CONTROL_CLASS,
                // while the strip is browsed on a very narrow phone, Back to {day} takes Today's room
                {'max-[380px]:hidden': weekOffset !== 0},
                'shrink-0 aria-disabled:cursor-default aria-disabled:border-line aria-disabled:text-text-faint aria-disabled:hover:border-line aria-disabled:hover:text-text-faint',
              )}>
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
