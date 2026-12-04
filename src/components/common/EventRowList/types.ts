import {TEventRowSurface} from '@/components/common/EventRow/types';
import {TEvent} from '@/redux/events/types';

export type TEventRowListProps = {
  // the day's events in stored order
  events: TEvent[];
  // the Agenda panel's "Show in agenda" target, lit and scrolled into view
  highlightedEventId?: string | null;
  // The surface the list sits on, so a hovered row lifts one step above it: 'base' (the default, the Agenda panel and
  // the Day board) or 'raised' (the Bottom sheet, whose rows are transparent on the sheet)
  surface?: TEventRowSurface;
  className?: string;
};
