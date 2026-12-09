import {TDateKey} from '@/services/dateUtils';

import {useComingUp} from './useComingUp';

// After that: the days with events after the next one (`nextDate`), for a list that already shows that next day (the
// free day's Next event, the Details sheet's "Next" lead), so no day is listed twice. Empty when nothing is next.
export const useAfterThat = (date: TDateKey, nextDate: TDateKey | null) => {
  // the hook can't be skipped, so it reads from the Viewed day when nothing is next, and the result goes unused
  const days = useComingUp(nextDate ?? date);

  return nextDate ? days : [];
};
