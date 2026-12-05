import {NavLink} from 'react-router';

import {useMediaQuery} from '@/hooks/useMediaQuery';
import {setIsOpenSidebar} from '@/redux/sidebar/sidebarSlice';
import {useAppDispatch} from '@/redux/store';
import {cx} from '@/services/utils';
import {RouterPaths} from '@/types/types';

// "Manage calendars" under My calendars: the way to the Calendars page, where calendars are made and changed (My
// calendars itself only filters). On phones the sidebar is an overlay drawer, so it closes to show the page.
const ManageCalendarsLink = () => {
  const dispatch = useAppDispatch();
  const isOverlay = useMediaQuery({size: 'sm', direction: 'to'});

  return (
    <NavLink
      to={RouterPaths.calendars}
      onClick={() => {
        if (isOverlay) dispatch(setIsOpenSidebar(false));
      }}
      className={({isActive}) =>
        cx(
          'mt-2 flex min-h-11 items-center px-2.5 text-para-s transition-colors hover:text-text md:min-h-9',
          isActive ? 'text-text' : 'text-text-muted',
        )
      }>
      Manage calendars
    </NavLink>
  );
};

export default ManageCalendarsLink;
