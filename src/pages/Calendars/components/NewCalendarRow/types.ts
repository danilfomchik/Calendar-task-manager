import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {TCalendarId} from '@/redux/myCalendars/types';

export type TNewCalendarRowProps = {
  // counts up each time something else (the Calendars sheet's green add) asks for the row to open
  addRequest?: number;
  // a calendar was made, and how its name was submitted
  onCreated?: (id: TCalendarId, via: TNameSubmitVia) => void;
};
