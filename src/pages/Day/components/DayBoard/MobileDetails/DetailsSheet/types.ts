import {TDetailItem} from '@/pages/Day/components/DayBoard/types';
import {TDateKey} from '@/services/dateUtils';

export type TDetailsSheetProps = {
  date: TDateKey;
  items: TDetailItem[];
};
