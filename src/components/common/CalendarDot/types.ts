export type TCalendarDotProps = {
  // the calendar's colour
  color: string | undefined;
  // the selected ring My calendars draws around a selected calendar's dot
  isSelected?: boolean;
  // the box size (e.g. `size-2.5`); defaults to `size-2`
  className?: string;
};
