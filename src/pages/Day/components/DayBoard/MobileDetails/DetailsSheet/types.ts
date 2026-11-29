import {TDateKey} from '@/services/dateUtils';

import {TDetailItem} from '../types';

export type TDetailsSheetProps = {
  date: TDateKey;
  items: TDetailItem[];
};
