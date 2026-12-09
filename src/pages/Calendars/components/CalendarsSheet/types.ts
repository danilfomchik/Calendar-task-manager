import {ReactNode} from 'react';

import {TCalendar, TCalendarId, TEventCounts} from '@/redux/myCalendars/types';

export type TCalendarsSheetProps = {
  calendars: TCalendar[];
  // the calendar the hero shows, outlined in the Month mix
  selectedId: TCalendarId | null;
  // the collapsed height (px), the header alone grown to the room under the month grid: at least CALENDARS_SHEET_PEEK
  peek: number;
  // every event in the shown month, for the header's summary line
  monthTotal: number;
  // each calendar's events in the shown month, for the Month mix
  monthCounts: TEventCounts;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  // the green add: opens the sheet on the New calendar field
  onAdd: () => void;
  // the list
  children: ReactNode;
};
