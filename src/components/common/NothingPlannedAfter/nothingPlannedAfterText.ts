import {TDateKey, formatDayMonth} from '@/services/dateUtils';

// "Nothing planned after 10 December.", the closing line of a list of what is coming when no event follows `date`
export const nothingPlannedAfterText = (date: TDateKey) => `Nothing planned after ${formatDayMonth(date)}.`;
