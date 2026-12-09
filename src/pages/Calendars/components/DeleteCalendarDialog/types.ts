import {TCalendar, TDeletedCalendar} from '@/redux/myCalendars/types';

export type TDeleteCalendarDialogProps = {
  calendar: TCalendar;
  // its events across all dates
  count: number;
  // id for the dialog's heading, which names the Modal
  titleId: string;
  onClose: () => void;
  // the calendar was deleted, as it was before (for Undo)
  onDeleted?: (deleted: TDeletedCalendar) => void;
};

// What the confirmation does with the calendar's events
export type TEventsChoice = 'move' | 'delete';
