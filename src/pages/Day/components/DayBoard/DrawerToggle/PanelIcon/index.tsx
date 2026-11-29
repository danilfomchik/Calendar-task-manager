import {TPanelIconProps} from './types';

// A drawn panel: a frame with a strip down its right side, filled while the panel is out
const PanelIcon = ({isFilled}: TPanelIconProps) => (
  <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.25">
    <rect x="1.75" y="2.75" width="12.5" height="10.5" />
    <path d="M10 2.75v10.5" />
    {isFilled && <path d="M10 2.75h4.25v10.5H10z" fill="currentColor" />}
  </svg>
);

export default PanelIcon;
