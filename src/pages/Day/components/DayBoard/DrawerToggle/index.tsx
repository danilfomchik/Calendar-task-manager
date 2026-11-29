import {cx} from '@/services/utils';

import {TDrawerToggleProps} from './types';

// The drawer's own control, level with Quick add, and named in words so it is clear what it opens: "Hide details" while
// the drawer is open; when shut it stays as the slim rail (2.5rem) with "Details" set vertically beside the panel icon.
// The icon's right strip is filled while open. Below lg there is no drawer to close, so it is not shown.
const DrawerToggle = ({isOpen, onToggle}: TDrawerToggleProps) => (
  <button
    type="button"
    aria-expanded={isOpen}
    aria-controls="day-aside-content"
    onClick={onToggle}
    className={cx(
      'hidden cursor-pointer items-center border border-line-strong text-text-muted transition-colors hover:border-text-faint hover:text-text lg:flex',
      isOpen ? 'ml-auto h-12.5 gap-2 px-3' : 'w-10 flex-col gap-3 py-3',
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
      <path
        d="M10 2.75h4.25v10.5H10z"
        fill="currentColor"
        className={cx('transition-opacity duration-300 motion-reduce:transition-none', !isOpen && 'opacity-0')}
      />
    </svg>
    <span className={cx('text-caption font-semibold tracking-widest', !isOpen && '[writing-mode:vertical-rl]')}>
      {isOpen ? 'Hide details' : 'Show details'}
    </span>
  </button>
);

export default DrawerToggle;
