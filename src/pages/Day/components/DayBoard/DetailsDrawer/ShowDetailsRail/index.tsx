import DrawerToggle from '@/pages/Day/components/DayBoard/DrawerToggle';
import PanelIcon from '@/pages/Day/components/DayBoard/DrawerToggle/PanelIcon';

import {TShowDetailsRailProps} from './types';

// The shut drawer's 2.5rem rail, running its full height: a framed tab at its top (the panel icon over the label set
// vertically, in the bar's border, brightening on hover as the bar's does) over a plain strip. The whole strip is the
// "Show details" button, tinted on hover
const ShowDetailsRail = ({isOpen, onToggle, buttonRef}: TShowDetailsRailProps) => (
  <DrawerToggle
    isShown={!isOpen}
    isOpen={isOpen}
    onToggle={onToggle}
    buttonRef={buttonRef}
    className="absolute inset-y-0 right-0 w-10 flex-col hover:bg-surface-raised">
    <span className="flex flex-col items-center gap-2 border border-line-strong py-2 transition-colors duration-200 ease-out group-hover:border-text-faint motion-reduce:transition-none">
      <PanelIcon isFilled={false} />
      <span className="text-caption font-semibold tracking-widest [writing-mode:vertical-rl]">Show details</span>
    </span>
  </DrawerToggle>
);

export default ShowDetailsRail;
