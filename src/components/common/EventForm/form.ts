import {object, string} from 'yup';

export const validation = object().shape({
  eventTitle: string()
    .required('Give the event a title')
    .test('empty-check', 'Give the event a title', name => !!name.trim().length),
  eventYear: string().required(),
  eventMonth: string().required(),
  eventDay: string().required(),
  eventDescription: string(),
  // a calendar id, or NO_CALENDAR; the field only offers those
  eventCalendar: string().required('Calendar is required'),
});
