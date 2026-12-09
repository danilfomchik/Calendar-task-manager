import DrawerToggle from '@/pages/Day/components/DayBoard/DrawerToggle';
import PanelIcon from '@/pages/Day/components/DayBoard/DrawerToggle/PanelIcon';
import {HIDE_DETAILS_BAR_FRAME_CLASS} from '@/services/dayBoardLayoutClasses';
import {cx} from '@/services/utils';

import {THideDetailsBarProps} from './types';

// The open drawer's compact "Hide details" bar at the top right of the drawer, named in words so it is clear
// what it closes. The icon's right strip is filled: the panel is out
const HideDetailsBar = ({isOpen, onToggle, buttonRef}: THideDetailsBarProps) => (
  <DrawerToggle
    isShown={isOpen}
    isOpen={isOpen}
    onToggle={onToggle}
    buttonRef={buttonRef}
    className={cx(HIDE_DETAILS_BAR_FRAME_CLASS, 'self-end hover:border-text-faint')}>
    <PanelIcon isFilled />
    <span className="text-caption font-semibold tracking-widest">Hide details</span>
  </DrawerToggle>
);

export default HideDetailsBar;
