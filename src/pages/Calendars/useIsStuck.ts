import {RefObject, useEffect, useState} from 'react';

// Whether a sticky element has reached the top of its scroll container (its nearest `main`) and is now held there,
// with content passing under it
export const useIsStuck = (ref: RefObject<HTMLElement>) => {
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const element = ref.current;
    const scroller = element?.closest('main');

    if (!element || !scroller) return;

    const update = () =>
      setIsStuck(
        scroller.scrollTop > 0 && element.getBoundingClientRect().top - scroller.getBoundingClientRect().top < 1,
      );

    update();
    scroller.addEventListener('scroll', update, {passive: true});

    return () => scroller.removeEventListener('scroll', update);
  }, [ref]);

  return isStuck;
};
