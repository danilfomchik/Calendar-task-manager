import {TEvent} from '@/redux/events/types';
import {TCalendarId} from '@/redux/myCalendars/types';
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
  eventCalendar: TCalendarId;
  eventDescription?: string;
};
