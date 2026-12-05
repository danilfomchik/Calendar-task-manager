import {useLayoutEffect} from 'react';

import {useMediaQuery} from '@/hooks/useMediaQuery';
import {setIsOpenSidebar} from '@/redux/sidebar/sidebarSlice';
import {useAppDispatch} from '@/redux/store';

// Saved data (events, the count map, ...) is loaded into the store by loadPreloadedState (redux/hydration.ts)
const DataInitWrapper = () => {
  const dispatch = useAppDispatch();
  const isMobileScreen = useMediaQuery({size: 'md', direction: 'to'});

  useLayoutEffect(() => {
    dispatch(setIsOpenSidebar(!isMobileScreen));
  }, [dispatch, isMobileScreen]);

  return null;
};

export default DataInitWrapper;
