import {TDateKey} from '@/services/dateUtils';

export type TDayPageSkeletonProps = {
  // the day being opened, to know whether its drawer will hold Coming up (only a day with events does)
  date?: TDateKey;
};
