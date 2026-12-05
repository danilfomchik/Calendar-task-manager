import {useSelector} from 'react-redux';
import {Link} from 'react-router';

import SidebarToggle from '@/components/common/SidebarToggle';
import ArrowLeft from '@/components/ui/icons/ArrowLeft';
import {selectIsSidebarOpen} from '@/redux/sidebar/selectors';
import {HAIRLINE_CONTROL_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';
import {RouterPaths} from '@/types/types';

// The Calendars page's controls row, built like the Day page's Masthead row. "Back to month" goes Home, which still
// shows the month and selection it had: this page never touches the date slice.
const CalendarsHeader = () => {
  const isSidebarOpen = useSelector(selectIsSidebarOpen);

  return (
    <header
      className={cx('flex h-16 shrink-0 items-center gap-2 border-b border-line px-3 md:h-18 md:gap-0 md:px-6', {
        'md:gap-5': !isSidebarOpen,
      })}>
      <SidebarToggle className={cx({'md:hidden': isSidebarOpen})} />

      <Link to={RouterPaths.home} className={HAIRLINE_CONTROL_CLASS}>
        <ArrowLeft size="size-4" aria-hidden />
        Back to month
      </Link>
    </header>
  );
};

export default CalendarsHeader;
