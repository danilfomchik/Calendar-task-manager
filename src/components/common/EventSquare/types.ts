export type TEventSquareProps = {
  // the event's calendar colour
  color: string | undefined;
  // a Dimmed event (its calendar left out by the Calendar filter): drawn hollow
  isDimmed?: boolean;
  // the box size (e.g. `size-1.5`); defaults to `size-2`
  className?: string;
};
