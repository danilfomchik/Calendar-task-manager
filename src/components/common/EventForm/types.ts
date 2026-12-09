import {TEvent} from '@/redux/events/types';
import {TCalendarKey} from '@/redux/myCalendars/types';
import {FormActionType} from '@/types/eventFormTypes';

export type TEventFormProps = {
  actionType?: FormActionType;
  event?: TEvent;
  date?: string;
  handleModalClose: () => void;
};

export type TFormValues = {
  eventTitle: string;
  eventYear: string;
  eventMonth: string;
  eventDay: string;
  // a calendar id, or NO_CALENDAR
  eventCalendar: TCalendarKey;
  eventDescription?: string;
};
