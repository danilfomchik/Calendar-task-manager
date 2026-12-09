import moment from 'moment';
import {useSelector} from 'react-redux';
import {NavLink} from 'react-router';

import CalendarIcon from '@/components/ui/icons/CalendarIcon';
import CalendarsIcon from '@/components/ui/icons/CalendarsIcon';
import DayIcon from '@/components/ui/icons/DayIcon';
import {useIsSidebarDrawer} from '@/hooks/useIsSidebarDrawer';
import {selectFullDate} from '@/redux/date/selectors';
import {setIsOpenSidebar} from '@/redux/sidebar/sidebarSlice';
import {useAppDispatch} from '@/redux/store';
import {getDayPath, getTodayKey} from '@/services/dateUtils';
import {cx} from '@/services/utils';
import {RouterPaths} from '@/types/types';

// The app's three places, at the top of the sidebar on every page: Month (Home, on the month it last showed), Today
// (today's Day page) and Calendars. The current one is raised with the green left rule of a pressed My calendars row
// (NavLink sets aria-current="page"). Each names where it lands on the right ("Dec 2026", "Sun 6"). Below lg the
// sidebar is an overlay drawer, so following a link closes it to show the page.
const AppNav = () => {
  const dispatch = useAppDispatch();
  const isDrawer = useIsSidebarDrawer();
  const homeMonth = useSelector(selectFullDate);
  const todayKey = getTodayKey();

  const items = [
    {to: RouterPaths.home, label: 'Month', hint: moment(homeMonth).format('MMM YYYY'), Icon: CalendarIcon},
    {to: getDayPath(todayKey), label: 'Today', hint: moment(todayKey).format('ddd D'), Icon: DayIcon},
    {to: RouterPaths.calendars, label: 'Calendars', hint: null, Icon: CalendarsIcon},
  ];

  return (
    <nav aria-label="App" className="border-y border-line py-2">
      <ul>
        {items.map(({to, label, hint, Icon}) => (
          <li key={label}>
            <NavLink
              to={to}
              end
              onClick={() => {
                if (isDrawer) dispatch(setIsOpenSidebar(false));
              }}
              className={({isActive}) =>
                cx(
                  'relative flex min-h-11 items-center gap-3 px-4 text-para-m transition-colors hover:bg-surface-raised hover:text-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action lg:min-h-9 lg:text-para-s',
                  isActive
                    ? 'bg-surface-raised text-text before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-action'
                    : 'text-text-muted',
                )
              }>
              <Icon className="size-5 shrink-0 lg:size-4" />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {hint && <span className="shrink-0 text-caption text-text-faint tabular-nums">{hint}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default AppNav;
