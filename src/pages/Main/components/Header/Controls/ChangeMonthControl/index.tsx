import {useSelector} from 'react-redux';

import ArrowLeft from '@/components/ui/icons/ArrowLeft';
import ArrowRight from '@/components/ui/icons/ArrowRight';
import {useGoToToday} from '@/pages/Main/hooks/useGoToToday';
import {shiftMonth} from '@/redux/date/dateSlice';
import {selectFullDate, selectSelectedDate} from '@/redux/date/selectors';
import {useAppDispatch} from '@/redux/store';
import {getTodayKey, getYearMonthKey} from '@/services/dateUtils';
import {MONTH_SEGMENT_CLASS, TODAY_CURRENT_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

// ‹ Today › as one segmented hairline control, at every width: Month swipe also steps the month on phones, but a
// gesture nobody can see is no substitute for the arrows (the title gives way for them there, CalendarDatePicker)
const ChangeMonthControl = () => {
  const dispatch = useAppDispatch();
  const fullDate = useSelector(selectFullDate);
  const selectedDate = useSelector(selectSelectedDate);
  const goToToday = useGoToToday();

  const today = getTodayKey();
  // nothing to return to when today's month is shown and today is selected. aria-disabled rather than disabled, so
  // the button keeps keyboard focus after the click that brought the page to today
  const isAtToday = selectedDate === today && getYearMonthKey(fullDate) === getYearMonthKey(today);

  return (
    <div role="group" aria-label="Month navigation" className="flex items-stretch border border-line-strong">
      <button
        type="button"
        aria-label="Previous month"
        title="Previous month"
        className={cx(MONTH_SEGMENT_CLASS, 'flex border-r border-line-strong')}
        onClick={() => dispatch(shiftMonth(-1))}>
        <ArrowLeft size="size-4" aria-hidden />
      </button>
      <button
        type="button"
        aria-disabled={isAtToday || undefined}
        className={cx(
          MONTH_SEGMENT_CLASS,
          // at today it reads as the current state, as the Day masthead's Today does: faint text underlined in today's
          // blue
          'flex px-2 text-para-s md:px-3 aria-disabled:cursor-default aria-disabled:text-text-faint aria-disabled:hover:bg-transparent aria-disabled:hover:text-text-faint',
          TODAY_CURRENT_CLASS,
        )}
        onClick={isAtToday ? undefined : goToToday}>
        Today
      </button>
      <button
        type="button"
        aria-label="Next month"
        title="Next month"
        className={cx(MONTH_SEGMENT_CLASS, 'flex border-l border-line-strong')}
        onClick={() => dispatch(shiftMonth(1))}>
        <ArrowRight size="size-4" aria-hidden />
      </button>
    </div>
  );
};

export default ChangeMonthControl;
