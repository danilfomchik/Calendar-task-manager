import {useSelector} from 'react-redux';

import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {selectAllTimeEventCounts, selectCalendarsList} from '@/redux/myCalendars/selectors';
import {NO_CALENDAR} from '@/services/constants';

import CalendarRow from './components/CalendarRow';
import CalendarsHeader from './components/CalendarsHeader';
import NewCalendarRow from './components/NewCalendarRow';
import NoCalendarRow from './components/NoCalendarRow';

// The Calendars page (GLOSSARY.md): every calendar as a row that is renamed and recoloured in place, saved at once,
// then "+ New calendar", then a read-only "No calendar" row while No-calendar events exist. Design notes:
// docs/design/calendars-page.md.
const CalendarsPage = () => {
  useDocumentTitle('Calendars');

  const calendars = useSelector(selectCalendarsList);
  const counts = useSelector(selectAllTimeEventCounts);
  const noCalendarCount = counts[NO_CALENDAR] ?? 0;

  return (
    <div className="flex min-h-full flex-col">
      <CalendarsHeader />

      <div className="w-full max-w-2xl px-3 py-6 md:px-6 md:py-8">
        <h1 className="text-h3 text-text md:text-h2">Calendars</h1>
        <p className="mt-1 text-para-s text-text-muted">
          Rename a calendar by clicking its name, recolour it from its swatch. Changes are saved as you make them.
        </p>

        {calendars.length === 0 && <p className="mt-6 text-para-m text-text-muted">No calendars yet</p>}

        <ul aria-label="Calendars" className="mt-6 border-t border-line">
          {calendars.map(calendar => (
            <CalendarRow key={calendar.id} calendar={calendar} count={counts[calendar.id] ?? 0} />
          ))}

          <NewCalendarRow />

          {noCalendarCount > 0 && <NoCalendarRow count={noCalendarCount} />}
        </ul>
      </div>
    </div>
  );
};

export default CalendarsPage;
