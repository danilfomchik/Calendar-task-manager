import {useLayoutEffect} from 'react';

import {useIsSidebarDrawer} from '@/hooks/useIsSidebarDrawer';
import {setIsOpenSidebar} from '@/redux/sidebar/sidebarSlice';
import {useAppDispatch} from '@/redux/store';

// Closes the sidebar below lg (1024px), where it is an overlay drawer (Aside), and opens it from lg, where it is the
// column the page is offset by; again whenever the screen crosses lg. The same on every page: the sidebar leads with
// the app's navigation (AppNav), so it has a job everywhere, and a choice made on one page isn't undone by the next.
const SidebarScreenSync = () => {
  const dispatch = useAppDispatch();
  const isDrawer = useIsSidebarDrawer();

  useLayoutEffect(() => {
    dispatch(setIsOpenSidebar(!isDrawer));
  }, [dispatch, isDrawer]);

  return null;
};

export default SidebarScreenSync;
