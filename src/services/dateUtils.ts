import moment, {Moment, MomentInput} from 'moment';

import {MonthParts} from '../types/types';
import {TOTAL_DAYS_IN_MONTH} from './constants';

export const getDate = (date: MomentInput) => {
  return moment(date);
};

export const createDate = (year: number, month: string, day: number) => {
  return moment().year(year).month(month).date(day).format('YYYY-MM-DD');
};

export const formatDate = (date: Moment, format: string) => {
  return date.format(format);
};

// The 'YYYY-MM' key of a date's month, as used by the per-month event-count map and to compare months
export const getYearMonthKey = (date: MomentInput) => moment(date).format('YYYY-MM');

export const getWeekDays = () => moment.weekdays(true);
export const getWeekDaysMin = () => moment.weekdaysMin(true);
export const getMonthsOptions = () => moment.months();

export const getYearsOptions = () => {
  const currentYear = moment().year();
  const startYear = currentYear - 10; // Adjust the range as needed

  return Array.from({length: 30}, (_, i) => (startYear + i).toString());
};

export const getMonthIndex = (month: string) => {
  return formatDate(moment().month(month), 'M');
};

export const getDays = (year: string, month: string) => {
  const monthIndex = getMonthIndex(month);
  const amountOfDays = moment([year, +monthIndex - 1]).daysInMonth();

  // No leading zero: dates read `D`, not `DD` (docs/design/overview.md)
  return Array.from({length: amountOfDays}, (_, i) => `${i + 1}`);
};

export const generateDatesArray = (year: string, month: string) => {
  const monthIndex = getMonthIndex(month);

  const startDate = moment(`${year}-${monthIndex}`, 'YYYY-M');
  const prevMonth = moment(startDate).add(-1, 'M');
  const nextMonth = moment(startDate).add(1, 'M');

  const prevMonthDates = generateDatesArrayByFullDate(prevMonth);
  const currentMonthDates = generateDatesArrayByFullDate(startDate);
  const nextMonthDates = generateDatesArrayByFullDate(nextMonth);

  const firstDateOfCurrentMonth = moment(currentMonthDates[0]);
  const firstDateOfCurrentMonthIndex = firstDateOfCurrentMonth.weekday();

  const partOfPrevMonthDates = getPartOfMonthDates(prevMonthDates, firstDateOfCurrentMonthIndex, MonthParts.END);
  const partOfNextMonthDates = getPartOfMonthDates(
    nextMonthDates,
    TOTAL_DAYS_IN_MONTH - [...partOfPrevMonthDates, ...currentMonthDates].length,
    MonthParts.START,
  );

  return [...partOfPrevMonthDates, ...currentMonthDates, ...partOfNextMonthDates];
};

const getPartOfMonthDates = (dates: string[], amountOfDays: number, part: MonthParts) => {
  if (part === MonthParts.START) {
    return dates.slice(0, amountOfDays);
  }

  return dates.slice(dates.length - amountOfDays);
};

const generateDatesArrayByFullDate = (date: Moment) => {
  const dates = [];
  const daysInMonth = date.daysInMonth();

  for (let i = 0; i < daysInMonth; i++) {
    dates.push(date.clone().add(i, 'days').format('YYYY-MM-DD'));
  }

  return dates;
};

export type TDirection = 1 | -1;

// The date key used in URLs, the events maps and the date slice
export const DATE_KEY_FORMAT = 'YYYY-MM-DD';
export type TDateKey = string; // a day written in DATE_KEY_FORMAT

// The two ways a day is written in the UI: weekday first, then the day before the month, no comma and no leading zero
// (docs/design/overview.md, "Dates"). Long for headings and accessible names, compact where space is tight.
export const DAY_LONG_FORMAT = 'dddd D MMMM'; // Thursday 26 November
export const DAY_COMPACT_FORMAT = 'ddd D MMM'; // Thu 26 Nov
export const DAY_MONTH_FORMAT = 'D MMMM'; // 26 November
// the narrowest day form, for a one-word reading under its own label (the phone Details sheet's Coming up chip and
// lead)
export const DAY_SHORT_FORMAT = 'D MMM'; // 26 Nov

export type TDayForm = 'long' | 'compact';

// A day in the long or compact form, with the year appended when it is not the current year
export const formatDay = (date: MomentInput, form: TDayForm = 'long') => {
  const day = moment(date);
  const format = form === 'long' ? DAY_LONG_FORMAT : DAY_COMPACT_FORMAT;

  return day.format(day.isSame(moment(), 'year') ? format : `${format} YYYY`);
};

// A day as its date and month alone ("26 November")
export const formatDayMonth = (date: MomentInput) => moment(date).format(DAY_MONTH_FORMAT);

export const getTodayKey = () => formatDate(getDate(new Date()), DATE_KEY_FORMAT);

// Route of the Day page for a date key (RouterPaths.day)
export const getDayPath = (date: string) => `/day/${date}`;

export const eventsNoun = (count: number) => (count === 1 ? 'event' : 'events');

export const formatEventsCount = (count: number) => `${count} ${eventsNoun(count)}`;

// "1 calendar", "4 calendars": the Calendars page's heading, as the Day page's events total reads "3 events"
export const formatCalendarsCount = (count: number) => `${count} ${count === 1 ? 'calendar' : 'calendars'}`;

// A count with its month, for screen readers where the visible count is a bare number under a month caption (My
// calendars, the Calendars page list): "1 event this month", "3 events in December 2026"
export const formatEventsIn = (count: number, when: string) => `${formatEventsCount(count)} ${when}`;

// The date key `days` after (or, negative, before) `date`
export const shiftDay = (date: string, days: number) => formatDate(moment(date).add(days, 'day'), DATE_KEY_FORMAT);

// A day's accessible label with its load, "Monday 9 November, 3 events" (Week strip, Upcoming, After that)
export const getDayCellLabel = (date: string, count: number) =>
  `${formatDay(date, 'long')}, ${formatEventsCount(count)}`;
