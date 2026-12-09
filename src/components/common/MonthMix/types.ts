import {TEventCounts} from '@/redux/myCalendars/types';

export type TMonthMixEntry = {id: string; color: string};

export type TMonthMixProps = {
  // the calendars in their order, "No calendar" last when it has events
  entries: TMonthMixEntry[];
  // each entry's events in the month
  counts: TEventCounts;
  // the entry whose segment is outlined in ink (the Calendars page's picked calendar)
  outlinedId?: string;
  // a title for the bar (the month's total), where a pointer can read it
  title?: string;
  // height and gap
  className?: string;
};
