import {TCalendar, TCalendarId} from '@/redux/myCalendars/types';

export type TCalendarSelectProps = {
  calendars: TCalendar[];
  // the picked calendar's id; null for No calendar
  value: TCalendarId | null;
  // null picks No calendar
  onChange: (calendarId: TCalendarId | null) => void;
};
