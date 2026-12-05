import {TEventSquareProps} from '@/components/common/EventSquare/types';

export type TEventSquaresListItemProps = {
  // the calendar's colour (one square per calendar in the day's mix)
  color: TEventSquareProps['color'];
  isDimmed?: boolean;
};
