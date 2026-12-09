import moment from 'moment';

import {DATE_KEY_FORMAT, TDateKey, formatDate} from '@/services/dateUtils';

// Monday to Sunday of the ISO week that contains `date`
export const getWeekDates = (date: string) => {
  const monday = moment(date).startOf('isoWeek');

  return Array.from({length: 7}, (_, i) => formatDate(monday.clone().add(i, 'day'), DATE_KEY_FORMAT));
};

// ISO week number: the app's locale week() (Monday start, week 1 holds 1 January) is not ISO
export const getWeekNumber = (date: string) => moment(date).isoWeek();

// The month (or two) a shown week falls in, as the month names and the year: {months: "Dec", year: "2026"},
// {months: "Nov–Dec", year: "2026"} for a week across a month end, {months: "Dec–Jan", year: "2026–2027"} across a year
// end. `long` spells the months out ("November–December").
export const getWeekMonths = (weekDates: TDateKey[], form: 'short' | 'long' = 'short') => {
  const first = moment(weekDates[0]);
  const last = moment(weekDates[weekDates.length - 1]);
  const month = form === 'short' ? 'MMM' : 'MMMM';

  return {
    months: first.isSame(last, 'month') ? first.format(month) : `${first.format(month)}–${last.format(month)}`,
    year: first.isSame(last, 'year') ? first.format('YYYY') : `${first.format('YYYY')}–${last.format('YYYY')}`,
  };
};
