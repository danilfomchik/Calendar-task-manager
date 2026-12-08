import {useSelector} from 'react-redux';

import BackToMonth from '@/components/common/BackToMonth';
import SidebarToggle from '@/components/common/SidebarToggle';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {selectIsSidebarOpen} from '@/redux/sidebar/selectors';
import {cx} from '@/services/utils';

import MonthControl from './MonthControl';
import {TCalendarsHeaderProps} from './types';

// The Calendars page's controls row: the sidebar toggle and one labelled back control, Back to month ("Dec 2026", the
// month Home shows; this page never touches the date slice), and at the row's end ‹ Today › for the month this page
// reads (MonthControl), where Home and the Day page keep theirs. Below lg the row stays at the top while the page
// scrolls, and once the hero has scrolled under it the picked calendar's name docks in its middle (`dockHost`,
// HeaderDock), so Back and the calendar's name are always in view; below sm Back is its arrow alone meanwhile, so the
// name fits between it and ‹ Today ›.
const CalendarsHeader = ({dockRef}: TCalendarsHeaderProps) => {
  const isSidebarOpen = useSelector(selectIsSidebarOpen);
  const {monthKey} = useCalendarsMonth();

  return (
    <header
      className={cx(
        'group/header flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface-base px-3 max-lg:sticky max-lg:top-0 max-lg:z-30 md:h-18 md:gap-5 md:px-6',
        {'lg:gap-0': isSidebarOpen},
      )}>
      <SidebarToggle className={cx({'lg:hidden': isSidebarOpen})} />

      <BackToMonth
        date={`${monthKey}-01`}
        className="shrink-0"
        labelClassName="max-sm:group-has-[[data-header-dock]]/header:hidden"
      />

      <div ref={dockRef} className="flex min-w-0 flex-1 justify-center" />

      <MonthControl />
    </header>
  );
};

export default CalendarsHeader;
