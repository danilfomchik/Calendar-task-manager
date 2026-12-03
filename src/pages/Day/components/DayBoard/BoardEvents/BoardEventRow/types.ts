import {TEvent} from '@/redux/events/types';

export type TBoardEventRowProps = {
  event: TEvent;
  // its place in the day's stored order, from 1: the events total counted out. null on a one-event day, where the cap
  // holds only the calendar bar
  position: number | null;
  // a Dimmed event: filtered out by the Calendar filter, shown but not editable
  isDimmed: boolean;
};
