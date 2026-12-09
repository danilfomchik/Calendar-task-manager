import {useMediaQuery} from './useMediaQuery';

// Whether the sidebar is an overlay drawer (below lg, 1024px) rather than the column the page is offset by: the drawer
// closes after a pick and keeps Tab inside while open (Aside, AppNav, MonthSmallCalendar, SidebarScreenSync)
export const useIsSidebarDrawer = () => useMediaQuery({size: 'md', direction: 'to'});
