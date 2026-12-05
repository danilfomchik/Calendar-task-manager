import {useRef} from 'react';
import {useSelector} from 'react-redux';

import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {selectAllTimeEventCounts, selectCalendarsList} from '@/redux/myCalendars/selectors';
import {NO_CALENDAR} from '@/services/constants';

import CalendarRow from './components/CalendarRow';
import CalendarsHeader from './components/CalendarsHeader';
import NewCalendarRow from './components/NewCalendarRow';
import NoCalendarRow from './components/NoCalendarRow';
import {useCalendarReorder} from './useCalendarReorder';

// The Calendars page (GLOSSARY.md): every calendar as a row that is renamed, recoloured and reordered in place, saved at once,
// then "+ New calendar", then a read-only "No calendar" row while No-calendar events exist. Design notes:
// docs/design/calendars-page.md.
const CalendarsPage = () => {
  useDocumentTitle('Calendars');

  const calendars = useSelector(selectCalendarsList);
  const counts = useSelector(selectAllTimeEventCounts);
  const noCalendarCount = counts[NO_CALENDAR] ?? 0;
  const listRef = useRef<HTMLUListElement>(null);
  const {rowReorder, announcement, hintId} = useCalendarReorder(calendars, listRef);

  return (
    <div className="flex min-h-full flex-col">
      <CalendarsHeader />

      <div className="w-full max-w-2xl px-3 py-6 md:px-6 md:py-8">
        <h1 className="text-h3 text-text md:text-h2">Calendars</h1>
        <p className="mt-1 text-para-s text-text-muted">
          Rename a calendar by clicking its name, recolour it from its swatch, reorder it from its handle. Changes are
          saved as you make them.
        </p>

        <p id={hintId} hidden>
          Drag to reorder, or press the Up and Down arrow keys.
        </p>
        <p role="status" className="sr-only">
          {announcement}
        </p>

        {calendars.length === 0 && <p className="mt-6 text-para-m text-text-muted">No calendars yet</p>}

        <ul ref={listRef} aria-label="Calendars" className="mt-6 border-t border-line">
          {calendars.map((calendar, index) => (
            <CalendarRow
              key={calendar.id}
              calendar={calendar}
              count={counts[calendar.id] ?? 0}
              reorder={rowReorder(calendar, index)}
            />
          ))}

          <NewCalendarRow />

          {noCalendarCount > 0 && <NoCalendarRow count={noCalendarCount} />}
        </ul>
      </div>
    </div>
  );
};

export default CalendarsPage;
