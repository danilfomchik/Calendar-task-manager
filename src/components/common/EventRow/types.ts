import {TEvent} from '@/redux/events/types';

export type TEventRowProps = {
  event: TEvent;
  // its place in the day's stored order, from 1: the events total counted out. null on a one-event day, where the cap
  // holds only the calendar bar
  position: number | null;
  // a Dimmed event: filtered out by the Calendar filter, shown but not editable
  isDimmed: boolean;
  // briefly set after the event's chip in the Month grid was clicked: the row scrolls into view and is lit
  isHighlighted?: boolean;
};
