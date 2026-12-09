import {nothingPlannedAfterText} from '@/components/common/NothingPlannedAfter/nothingPlannedAfterText';
import {formatDay, formatEventsCount} from '@/services/dateUtils';

import {useSheetAfterThat} from '../useSheetAfterThat';
import {TAfterThatReadingProps} from './types';

// The folded After that block's one-line reading in the Details sheet: the first day after the next one, "Wed 9 Dec ·
// 2 events", or "Nothing planned after 4 December.", never the next day the lead already shows
const AfterThatReading = ({date}: TAfterThatReadingProps) => {
  const {nextDate, days} = useSheetAfterThat(date);
  const first = days[0];

  if (first) return `${formatDay(first.date, 'compact')} · ${formatEventsCount(first.count)}`;
  return nextDate ? nothingPlannedAfterText(nextDate) : null;
};

export default AfterThatReading;
