import {useAfterThat} from '@/pages/Day/components/DayBoard/useAfterThat';
import {useComingUp} from '@/pages/Day/components/DayBoard/useComingUp';
import {TDateKey} from '@/services/dateUtils';

// After that under the Details sheet's "Next" lead: the next day with events (the one the lead shows) and the days
// after it
export const useSheetAfterThat = (date: TDateKey) => {
  const nextDate = useComingUp(date)[0]?.date ?? null;

  return {nextDate, days: useAfterThat(date, nextDate)};
};
