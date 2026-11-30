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

// When a day is, for a single row: getRelativeLabel's words in the coming week, the weekday when further off (with the
// year outside this one), and how long ago for a past day ("Yesterday", "3 days ago")
export const getRelativeWhen = (date: TDateKey) => {
  const day = moment(date);
  const today = moment(getTodayKey());

  if (day.isBefore(today, 'day')) return today.diff(day, 'days') === 1 ? 'Yesterday' : day.from(today);

  return getRelativeLabel(date) ?? day.format(day.year() === today.year() ? 'dddd' : 'dddd, YYYY');
};
