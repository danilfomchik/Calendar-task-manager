import {TRowReorder} from '@/pages/Calendars/useCalendarReorder';
import {TCalendar} from '@/redux/myCalendars/types';

export type TCalendarRowProps = {
  calendar: TCalendar;
  // its events across all dates
  count: number;
  reorder: TRowReorder;
};
