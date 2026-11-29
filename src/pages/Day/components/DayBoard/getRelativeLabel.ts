import moment from 'moment';

import {TDateKey, getTodayKey} from '@/services/dateUtils';

const MAX_RELATIVE_DAYS = 7;

// "Today" / "Tomorrow" / "in 3 days" for the coming week, counted from today (not from the Viewed day), so looking
// ahead from a past day still marks today; else null
export const getRelativeLabel = (date: TDateKey) => {
  const days = moment(date).diff(moment(getTodayKey()), 'days');

  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';

  return days > 1 && days <= MAX_RELATIVE_DAYS ? `in ${days} days` : null;
};
