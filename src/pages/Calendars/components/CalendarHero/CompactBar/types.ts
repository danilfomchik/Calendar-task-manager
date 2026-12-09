import {TCalendar} from '@/redux/myCalendars/types';

export type TCompactBarProps = {
  calendar: TCalendar;
  // the colour shown (a palette preview included)
  color: string;
  // its events in the shown month
  monthCount: number;
  // true once the hero has scrolled out of view
  isVisible: boolean;
  // the full-width sticky strip the bar is drawn into, so it spans the page rather than its column
  host: HTMLElement | null;
  onDelete: () => void;
  // back up to the hero, for renaming and recolouring
  onCustomise: () => void;
};
