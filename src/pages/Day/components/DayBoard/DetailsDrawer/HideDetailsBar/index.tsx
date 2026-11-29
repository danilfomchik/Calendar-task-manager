import DrawerToggle from '../../DrawerToggle';
import PanelIcon from '../../DrawerToggle/PanelIcon';
import {THideDetailsBarProps} from './types';

// The open drawer's "Hide details" bar, level with Quick add at the top of the drawer, named in words so it is clear
// what it closes. The icon's right strip is filled: the panel is out
const HideDetailsBar = ({isOpen, onToggle, buttonRef}: THideDetailsBarProps) => (
  <DrawerToggle
    isShown={isOpen}
    isOpen={isOpen}
    onToggle={onToggle}
    buttonRef={buttonRef}
    className="ml-auto h-12.5 items-center gap-2 border border-line-strong px-3 hover:border-text-faint">
    <PanelIcon isFilled />
    <span className="text-caption font-semibold tracking-widest">Hide details</span>
  </DrawerToggle>
);

export default HideDetailsBar;
