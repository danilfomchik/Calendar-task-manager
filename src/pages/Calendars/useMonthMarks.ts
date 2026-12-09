import {useMemo} from 'react';

import {TDraftColor} from '@/pages/Calendars/CalendarsPreviewContext';
import {TDayCalendar, TMonthMark} from '@/pages/Calendars/components/MonthGrid/types';
import {useMonthEvents} from '@/pages/Calendars/useMonthEvents';
import {getEventCalendarKey} from '@/redux/myCalendars/helpers';
import {TCalendar} from '@/redux/myCalendars/types';
import {NO_CALENDAR, NO_CALENDAR_COLOR} from '@/services/constants';

// The shown month's events of every calendar per date, in each calendar's colour (a colour the palette previews
// included, through `draft`): as grid marks, one per event (the wide grid), and as the day's calendars, one per
// calendar with events that day in the calendars' own order and No calendar last (the phone grid's squares, as on Home)
export const useMonthMarks = (calendars: TCalendar[], draft: TDraftColor | null) => {
  const events = useMonthEvents();

  return useMemo(() => {
    const colors = new Map<string, string>(calendars.map(calendar => [calendar.id, calendar.color]));
    if (draft) colors.set(draft.id, draft.color);
    const order = new Map<string, number>(calendars.map(({id}, index) => [id, index]));
    const rank = (key: string) => (key === NO_CALENDAR ? Infinity : (order.get(key) ?? Infinity));
    const marks: Record<string, TMonthMark[]> = {};
    const dayCalendars: Record<string, TDayCalendar[]> = {};

    events.forEach(event => {
      const key = getEventCalendarKey(event);
      const color = colors.get(key) ?? NO_CALENDAR_COLOR;

      (marks[event.date] ??= []).push({id: event.id, calendarKey: key, color, title: event.title});

      const day = (dayCalendars[event.date] ??= []);
      if (!day.some(({id}) => id === key)) day.push({id: key, color});
    });

    Object.values(dayCalendars).forEach(day => day.sort((a, b) => rank(a.id) - rank(b.id)));

    return {marks, dayCalendars, total: events.length};
  }, [events, calendars, draft]);
};
