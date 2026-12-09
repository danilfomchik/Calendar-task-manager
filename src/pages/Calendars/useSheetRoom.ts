import {RefObject, useLayoutEffect, useState} from 'react';

// The phone grid's weeks: Home's 56px at least, 72px at most
const MIN_WEEK_PX = 56;
const MAX_WEEK_PX = 72;

// The custom property the grid's section carries for its weeks' height (MonthGrid's phone grid reads it)
export const WEEK_HEIGHT_PROPERTY = '--week-height';

// Below lg, how the screen under the hero is shared between the month grid and the collapsed Calendars sheet, measured
// rather than guessed from the screen's height (a guess was off by a few px on some phones, so the page scrolled): -
// `weekHeight`: each of the six weeks takes what is left once the sheet's least peek (`minPeek`) is set aside, 56px to
// 72px. A short screen keeps 56px and the page scrolls a little under the sheet.
// - `peek`: the sheet's header grows from `minPeek` to meet the grid's foot (the foot of the scrolling `main` less the
// grid's), so no strip of page shows between them.
// Measured in the page's own coordinates, so scrolling doesn't change it; the weeks' height in use is read back from
// the grid's section, so a measure taken before a new height has rendered still adds up. Re-measured when the hero or
// grid changes size (a long name, the colour layer) and when the screen does, at most once a frame. While inactive or
// with no grid: `minPeek` and no week height (the grid's own 56px).
export const useSheetRoom = (gridRef: RefObject<HTMLElement | null>, minPeek: number, isActive: boolean) => {
  const [layout, setLayout] = useState<{room: number; weekHeight: number} | null>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const main = grid?.closest('main');

    if (!isActive || !grid || !main) {
      setLayout(null);

      return;
    }

    const measure = () => {
      const rect = grid.getBoundingClientRect();
      const top = rect.top - main.getBoundingClientRect().top + main.scrollTop;
      const shownWeek = parseFloat(getComputedStyle(grid).getPropertyValue(WEEK_HEIGHT_PROPERTY)) || MIN_WEEK_PX;
      // the section less its weeks: the weekday row and anything else above them
      const aboveWeeks = rect.height - 6 * shownWeek;
      const weekHeight = Math.min(
        MAX_WEEK_PX,
        Math.max(MIN_WEEK_PX, Math.floor((main.clientHeight - top - aboveWeeks - minPeek) / 6)),
      );
      // rounded up: the sheet may tuck a fraction of a pixel over the grid, never leave a hairline of page
      const room = Math.ceil(main.clientHeight - (top + aboveWeeks + 6 * weekHeight));

      setLayout(prev => (prev?.room === room && prev.weekHeight === weekHeight ? prev : {room, weekHeight}));
    };

    measure();

    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    const observer = new ResizeObserver(scheduleMeasure);
    // the hero area holds the hero and the grid: anything above the grid's foot that changes size resizes it
    observer.observe(grid.parentElement ?? grid);
    observer.observe(main);
    window.addEventListener('resize', scheduleMeasure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      cancelAnimationFrame(frame);
    };
  }, [gridRef, minPeek, isActive]);

  return {peek: Math.max(minPeek, layout?.room ?? 0), weekHeight: layout?.weekHeight ?? null};
};
