import {TRowReorder} from '@/pages/Calendars/useCalendarReorder';
import {TCalendar} from '@/redux/myCalendars/types';

export type TCalendarListItemProps = {
  calendar: TCalendar;
  // events in the shown month
  monthCount: number;
  // its share of the shown month's events (0 to 1), drawn under the name in the Calendars sheet
  monthShare: number;
  isSelected: boolean;
  onSelect: () => void;
  reorder: TRowReorder;
  // pointer or keyboard focus entering and leaving the item (the month grid brings its events forward)
  onHover: (isHovering: boolean) => void;
  // the surface the list sits on: the page, or the raised Calendars sheet below lg
  surface?: 'base' | 'raised';
};
