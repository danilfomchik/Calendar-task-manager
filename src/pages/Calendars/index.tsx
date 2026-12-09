import {CalendarsMonthProvider} from './CalendarsMonthContext';
import {CalendarsPreviewProvider} from './CalendarsPreviewContext';
import CalendarsContent from './components/CalendarsContent';

// The Calendars page (GLOSSARY.md): every calendar renamed, recoloured and reordered in place, saved at once. It reads
// one month at a time (the month Home showed, changed with ‹ Today › in the header). Design notes:
// docs/design/calendars-page.md.
const CalendarsPage = () => (
  <CalendarsMonthProvider>
    <CalendarsPreviewProvider>
      <CalendarsContent />
    </CalendarsPreviewProvider>
  </CalendarsMonthProvider>
);

export default CalendarsPage;
