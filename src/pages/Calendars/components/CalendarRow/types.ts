import {TCalendar} from '@/redux/myCalendars/types';

import {TRowReorder} from '../../useCalendarReorder';

export type TCalendarRowProps = {
  calendar: TCalendar;
  // its events across all dates
  count: number;
  reorder: TRowReorder;
};
