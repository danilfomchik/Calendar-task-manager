import {TEventSquareProps} from '@/components/common/EventSquare/types';

// the calendar's colour (one square per calendar in the day's mix) and whether the Calendar filter leaves it out
export type TEventSquaresListItemProps = Pick<TEventSquareProps, 'color' | 'isDimmed'>;
