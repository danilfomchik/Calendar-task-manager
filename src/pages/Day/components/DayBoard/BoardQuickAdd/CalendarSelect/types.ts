import {CalendarsNames, TCalendarsList} from '@/types/types';

export type TCalendarSelectProps = {
  calendars: TCalendarsList;
  value: CalendarsNames;
  onChange: (calendar: CalendarsNames) => void;
};
