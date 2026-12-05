import {TCalendar} from '@/redux/myCalendars/types';

export type TDeleteCalendarDialogProps = {
  calendar: TCalendar;
  // its events across all dates
  count: number;
  // id for the dialog's heading, which names the Modal
  titleId: string;
  onClose: () => void;
};

// What the confirmation does with the calendar's events
export type TEventsChoice = 'move' | 'delete';
