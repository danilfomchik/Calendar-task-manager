import {TCalendar, TDeletedCalendar} from '@/redux/myCalendars/types';

export type TCalendarHeroProps = {
  calendar: TCalendar;
  // its events across all dates, and in the shown month
  count: number;
  monthCount: number;
  // where the collapsed bar is drawn (a full-width sticky strip owned by the page)
  barHost?: HTMLElement | null;
  // below lg, the slot in the sticky page header the name docks in once it has scrolled under it
  dockHost?: HTMLElement | null;
  // the calendar was just deleted from its confirmation, as it was (for Undo)
  onDeleted?: (deleted: TDeletedCalendar) => void;
};
