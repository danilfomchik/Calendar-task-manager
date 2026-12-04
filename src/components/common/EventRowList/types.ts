import {TEvent} from '@/redux/events/types';

export type TEventRowListProps = {
  // the day's events in stored order
  events: TEvent[];
  // the Agenda panel's "Show in agenda" target, lit and scrolled into view
  highlightedEventId?: string | null;
  className?: string;
};
