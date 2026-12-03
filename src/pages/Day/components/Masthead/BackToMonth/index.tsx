import moment from 'moment';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router';

import ArrowLeft from '@/components/ui/icons/ArrowLeft';
import {setFullDate, setSelectedDate} from '@/redux/date/dateSlice';
import {selectFullDate, selectHasShownMonthGrid} from '@/redux/date/selectors';
import {useAppDispatch} from '@/redux/store';
import {HAIRLINE_CONTROL_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';
import {RouterPaths} from '@/types/types';

import {TBackToMonthProps} from './types';

// Back to the Month grid the user came from. The Day page never writes the date slice, so when Home was shown
// earlier in this session the slice still holds Home's month and selection: go back to them untouched.
// On a direct load (or reload) of a Day URL there is no such month, so show the Viewed day's month with the
// Viewed day selected. On phones it gives way to Back to {day} while another week is browsed (Masthead), so the
// row never holds two back arrows. Not navigate(-1): after stepping between days that would land on the previous day,
// and on a direct load it would leave the app.
const BackToMonth = ({date, className, buttonRef}: TBackToMonthProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const hasShownMonthGrid = useSelector(selectHasShownMonthGrid);
  const homeMonth = useSelector(selectFullDate);
  const month = moment(hasShownMonthGrid ? homeMonth : date);
  const monthLabel = month.format('MMMM YYYY');
  const shortMonthLabel = month.format('MMM YYYY');

  const handleClick = () => {
    if (!hasShownMonthGrid) {
      dispatch(setFullDate(date));
      dispatch(setSelectedDate(date));
    }

    navigate(RouterPaths.home);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-label={`Back to ${monthLabel}`}
      className={cx(HAIRLINE_CONTROL_CLASS, className)}>
      <ArrowLeft size="size-4" aria-hidden />
      {/* the short month name keeps the label on one line on narrow phones (360px), where the full one wrapped */}
      <span className="whitespace-nowrap">
        <span className="min-[400px]:hidden">{shortMonthLabel}</span>
        <span className="hidden min-[400px]:inline">{monthLabel}</span>
      </span>
    </button>
  );
};

export default BackToMonth;
