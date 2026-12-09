export type TEventSquare = {
  // the calendar key the square stands for
  id: string;
  color: string;
  // hollow: the calendar steps back
  isDimmed: boolean;
};

export type TEventSquaresRowProps = {
  // one per calendar with events that day, in the calendars' order, No calendar last
  squares: TEventSquare[];
  className?: string;
};
