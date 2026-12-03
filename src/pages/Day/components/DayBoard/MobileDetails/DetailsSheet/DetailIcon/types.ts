import {TDetailItem} from '@/pages/Day/components/DayBoard/types';

export type TDetailIconProps = {
  item: TDetailItem;
  className?: string;
  // Weather without a forecast (yet) keeps a plain cloud instead of nothing, as the jump bar's tabs always have a mark
  isMarkAlways?: boolean;
};
