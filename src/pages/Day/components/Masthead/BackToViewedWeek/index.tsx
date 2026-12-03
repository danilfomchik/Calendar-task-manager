import moment from 'moment';

import ArrowLeft from '@/components/ui/icons/ArrowLeft';
import {DAY_SHORT_FORMAT, formatDay} from '@/services/dateUtils';
import {HAIRLINE_CONTROL_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {TBackToViewedWeekProps} from './types';

// Shown after swiping the Week strip away from the Viewed day's week; one tap returns to it. Visible text is the compact
// day ("Back to Thu 26 Nov"), its name the long one. On phones it is the row's only back control while it shows (in
// Back to month's place, which returns once the Viewed day's week is back): the return arrow and the short day, "26
// Nov", leaving room for the browsed week's month.
const BackToViewedWeek = ({date, onClick, className}: TBackToViewedWeekProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Back to ${formatDay(date)}`}
    className={cx(HAIRLINE_CONTROL_CLASS, 'min-w-0 shrink-0 whitespace-nowrap max-md:px-2.5', className)}>
    {/* on phones the return arrow and the day are enough: "Back to" no longer fits beside the other controls */}
    <span aria-hidden className="md:hidden">
      <ArrowLeft size="size-4" />
    </span>
    <span className="max-md:hidden">Back to {formatDay(date, 'compact')}</span>
    <span className="md:hidden">{moment(date).format(DAY_SHORT_FORMAT)}</span>
  </button>
);

export default BackToViewedWeek;
