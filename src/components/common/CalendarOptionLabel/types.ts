import {TCalendar} from '@/redux/myCalendars/types';

export type TCalendarOptionLabelProps = {
  calendars: TCalendar[];
  // a calendar id, or NO_CALENDAR
  option: string;
};
