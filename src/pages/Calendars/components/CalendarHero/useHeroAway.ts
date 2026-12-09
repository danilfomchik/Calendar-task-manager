import {RefObject, useEffect, useState} from 'react';

import {STICKY_HEAD_PX} from '@/pages/Calendars/constants';

// how far the hero's top must pass under the page's sticky head before it counts as scrolled away
const HERO_HEADING_PX = 8;

type TAwayOptions = {
  // the height of what is pinned at the top of the scroller (px): the page's sticky head by default
  offset?: number;
  // which edge of the element must pass under it: its top (it has started to go) or its bottom (it has gone)
  edge?: 'top' | 'bottom';
  // off: never away (the hook isn't needed at this width)
  isEnabled?: boolean;
};

// Whether an element of the hero has scrolled under what is pinned at the top of the page's scroll container (its
// nearest `main`): from lg its top under the sticky head (the compact bar comes in), below lg the name's bottom under
// the sticky header (the name docks there)
export const useHeroAway = (
  ref: RefObject<HTMLElement>,
  {offset = STICKY_HEAD_PX - HERO_HEADING_PX, edge = 'top', isEnabled = true}: TAwayOptions = {},
) => {
  const [isAway, setIsAway] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const scroller = element?.closest('main');

    if (!isEnabled || !element || !scroller) {
      setIsAway(false);

      return;
    }

    const update = () => {
      const rect = element.getBoundingClientRect();

      setIsAway((edge === 'top' ? rect.top : rect.bottom) - scroller.getBoundingClientRect().top < offset);
    };

    update();
    scroller.addEventListener('scroll', update, {passive: true});

    return () => scroller.removeEventListener('scroll', update);
  }, [ref, offset, edge, isEnabled]);

  return isAway;
};
