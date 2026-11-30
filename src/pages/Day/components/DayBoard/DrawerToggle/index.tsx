import {cx} from '@/services/utils';

import {DETAILS_DRAWER_CONTENT_ID} from '../constants';
import {TDrawerToggleProps} from './types';

// The button both forms of the drawer's own control are made of (HideDetailsBar while the drawer is open,
// ShowDetailsRail while it is shut). They crossfade with the drawer: only the form in view is reachable, the other is
// inert. Below lg there is no drawer to close, so neither is shown.
const DrawerToggle = ({isShown, isOpen, onToggle, buttonRef, className, children}: TDrawerToggleProps) => (
  <button
    ref={buttonRef}
    type="button"
    aria-expanded={isOpen}
    aria-controls={DETAILS_DRAWER_CONTENT_ID}
    inert={isShown ? undefined : ''}
    onClick={onToggle}
    className={cx(
      'group hidden cursor-pointer text-text-muted select-none hover:text-text lg:flex',
      // Leaving goes first and fast (at once under reduced motion, so it never shares the strip with what arrives);
      // arriving waits 150ms: the bar fades in with the drawer's content, the rail while the column is still closing
      // on it, so the drawer's edge is never empty. Visibility is transitioned only on the way out: arriving, the form
      // is visible (so focusable, to take focus from the pressed one) from the first frame
      'ease-out motion-reduce:delay-0',
      isShown
        ? // Only the fade is delayed, so hover answers at once. The delay list pairs with the property list by
          // position: keep opacity first in both, and give any property added after it a 0s delay
          'transition-[opacity,color,background-color,border-color] duration-200 delay-[150ms,0s,0s,0s]'
        : 'invisible opacity-0 transition-[opacity,color,background-color,border-color,visibility] duration-100 motion-reduce:duration-0',
      className,
    )}>
    {children}
  </button>
);

export default DrawerToggle;
