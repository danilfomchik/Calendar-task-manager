import moment from 'moment';

import {TDateKey, getTodayKey} from '@/services/dateUtils';

const MAX_RELATIVE_DAYS = 7;

// When a later day is, counted from the Viewed day (`from`), for a single row: on today "Tomorrow" / "in 3 days", on
// any other day "Next day" / "3 days later", so a past day never reads its own future as "6 days ago"; the weekday
// when more than a week off (with the year outside the Viewed day's)
export const getRelativeWhen = (date: TDateKey, from: TDateKey) => {
  const day = moment(date);
  const start = moment(from);
  const days = day.diff(start, 'days');
  const isFromToday = from === getTodayKey();

  if (days === 1) return isFromToday ? 'Tomorrow' : 'Next day';
  if (days > 1 && days <= MAX_RELATIVE_DAYS) return isFromToday ? `in ${days} days` : `${days} days later`;

  return day.format(day.year() === start.year() ? 'dddd' : 'dddd, YYYY');
};
