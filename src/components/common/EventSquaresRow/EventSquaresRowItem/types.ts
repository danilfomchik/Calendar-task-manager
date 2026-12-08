import {TEventSquareProps} from '@/components/common/EventSquare/types';

// the calendar's colour (one square per calendar in the day's mix) and whether it steps back
export type TEventSquaresRowItemProps = Pick<TEventSquareProps, 'color' | 'isDimmed'>;
