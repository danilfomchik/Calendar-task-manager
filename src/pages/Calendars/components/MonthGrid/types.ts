export type TMonthMark = {
  id: string;
  // the calendar key the event is under, to dim it when another calendar is being looked at
  calendarKey: string;
  color: string;
  title: string;
};

// a calendar with events on a day (the phone grid's square for it)
export type TDayCalendar = {
  // the calendar key
  id: string;
  color: string;
};

export type TMonthGridProps = {
  // 'YYYY-MM'
  monthKey: string;
  // from lg: a square per event
  marksByDate: Record<string, TMonthMark[] | undefined>;
  // below lg: a square per calendar, in the calendars' order
  calendarsByDate: Record<string, TDayCalendar[] | undefined>;
  // while set, marks of other calendars are dimmed
  focusKey?: string | null;
};
