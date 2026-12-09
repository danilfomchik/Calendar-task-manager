import {cx} from '@/services/utils';

import {TStepLinkProps} from './types';

// Chevron at either end (a sunken end cap of the board) of the Week strip (also on phones, beside the swipe): shows the previous / next week, without changing the Viewed day
const StepLink = ({side, onClick}: TStepLinkProps) => {
  const isPrev = side === 'prev';
  const label = `${isPrev ? 'Previous' : 'Next'} week`;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cx(
        'relative z-10 flex w-9 shrink-0 cursor-pointer items-center justify-center bg-surface-sunken text-text-muted transition-colors hover:bg-surface-raised hover:text-action focus-visible:-outline-offset-2 md:w-11 md:before:content-none',
        // Phones: invisible hit area extends 8px into the neighbouring day cell (36px cap + 8px = 44px target)
        "before:absolute before:inset-y-0 before:content-['']",
        isPrev
          ? 'border-r border-line before:-right-2 before:left-0'
          : 'border-l border-line before:-left-2 before:right-0',
      )}>
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-4 md:size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}>
        <path d={isPrev ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} strokeLinecap="square" />
      </svg>
    </button>
  );
};

export default StepLink;
