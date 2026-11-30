import {ReactNode} from 'react';

export type TBoardRowCapProps = {
  // the cap's own layout and hover tint
  className?: string;
  // the bar's fill: the calendar colour, hatched when dimmed, dashed for the empty slot
  barClassName?: string;
  // what sits above the bar: the row's number, or the Next event's date
  children?: ReactNode;
};
