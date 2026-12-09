import {RefObject} from 'react';

import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {TRowReorder} from '@/pages/Calendars/useCalendarReorder';
import {TCalendar, TCalendarId, TDeletedCalendar} from '@/redux/myCalendars/types';

// What the Calendars workspace is given: the calendars, the reorder wiring from useCalendarReorder and the page's
// hosts and handlers (it reads the counts itself)
export type TCalendarsWorkspaceProps = {
  calendars: TCalendar[];
  listRef: RefObject<HTMLUListElement>;
  // the page's h1 ("4 calendars"), which takes focus when the page opens (and in place of a list row in the closed
  // Calendars sheet below lg); it heads the list from lg
  headingRef: RefObject<HTMLHeadingElement>;
  rowReorder: (calendar: TCalendar, index: number) => TRowReorder;
  // the full-width sticky strip at the top of the page that the hero's collapsed bar is drawn into
  barHost: HTMLElement | null;
  // below lg, the slot in the sticky page header the hero docks the calendar's name in
  dockHost: HTMLElement | null;
  // the calendar the hero shows (the page keeps it, so a delete and its Undo can move it); null means the first
  selectedId: TCalendarId | null;
  onSelect: (id: TCalendarId) => void;
  // the hero's calendar was just deleted (for Undo)
  onDeleted: (deleted: TDeletedCalendar) => void;
  // a calendar was just made in the list, named by Enter or by leaving the field
  onCreated: (id: TCalendarId, via: TNameSubmitVia) => void;
  // below lg, the collapsed Calendars sheet's height changed (px), for the Undo toast above it
  onSheetPeekChange: (peek: number) => void;
};
