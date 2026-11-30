import {RefObject, createContext, useContext} from 'react';

// The Day page's one scroller (the page body under the Masthead), for blocks that must act on it from deep in the
// board: the phone Details sheet holds it still while open. Set after the board's own layout effects on mount, so read
// it in an effect or handler, not during render.
export const DayScrollerContext = createContext<RefObject<HTMLDivElement | null>>({current: null});

export const useDayScroller = () => useContext(DayScrollerContext);
