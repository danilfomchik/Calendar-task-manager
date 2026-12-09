import {RefObject, useLayoutEffect, useState} from 'react';

// How many items `itemPx` wide fit across the element right now, kept up to date as it resizes (at least 1)
export const useFitCount = (ref: RefObject<HTMLElement>, itemPx: number) => {
  const [count, setCount] = useState(1);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => setCount(Math.max(1, Math.floor(element.clientWidth / itemPx)));
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref, itemPx]);

  return count;
};
