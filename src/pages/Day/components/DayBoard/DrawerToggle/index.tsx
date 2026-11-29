import {cx} from '@/services/utils';

import {DETAILS_DRAWER_CONTENT_ID} from '../constants';
import {TDrawerToggleProps} from './types';

// The drawer's own control, named in words so it is clear what it opens. It has two forms that crossfade with the
// drawer: the "Hide details" bar level with Quick add while the drawer is open, and, when it is shut, the 2.5rem rail
// that runs the drawer's full height, the whole strip a "Show details" button with the panel icon and the label set
// vertically at its top. Only the form in view is reachable; the other is inert. The icon's right strip is filled on
// the bar (the panel is out). Below lg there is no drawer to close, so neither is shown.
const DrawerToggle = ({variant, isOpen, onToggle, buttonRef}: TDrawerToggleProps) => {
  const isBar = variant === 'bar';
  const isShown = isBar ? isOpen : !isOpen;

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={DETAILS_DRAWER_CONTENT_ID}
      inert={isShown ? undefined : ''}
      onClick={onToggle}
      className={cx(
        'hidden cursor-pointer items-center border border-line-strong text-text-muted hover:border-text-faint hover:text-text lg:flex',
        // Leaving goes first and fast (at once under reduced motion, so it never shares the strip with what arrives);
        // arriving waits 150ms: the bar fades in with the drawer's content, the rail while the column is still closing
        // on it, so the drawer's edge is never empty. Visibility is transitioned only on the way out: arriving, the
        // form is visible (so focusable, to take focus from the pressed one) from the first frame
        'ease-out motion-reduce:delay-0',
        isBar ? 'ml-auto h-12.5 gap-2 px-3' : 'absolute inset-y-0 right-0 w-10 flex-col gap-3 py-3',
        isShown
          ? 'transition-[color,border-color,opacity] delay-150 duration-200'
          : 'invisible opacity-0 transition-[color,border-color,opacity,visibility] duration-100 motion-reduce:duration-0',
      )}>
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="size-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25">
        <rect x="1.75" y="2.75" width="12.5" height="10.5" />
        <path d="M10 2.75v10.5" />
        {isBar && <path d="M10 2.75h4.25v10.5H10z" fill="currentColor" />}
      </svg>
      <span className={cx('text-caption font-semibold tracking-widest', !isBar && '[writing-mode:vertical-rl]')}>
        {isBar ? 'Hide details' : 'Show details'}
      </span>
    </button>
  );
};

export default DrawerToggle;
