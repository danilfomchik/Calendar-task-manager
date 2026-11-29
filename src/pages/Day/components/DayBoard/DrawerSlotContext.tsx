import {ReactNode, createContext, useContext} from 'react';

// What a block in the Details drawer knows about its own folding, given by its DrawerSlot. Outside the drawer (the
// phone Details sheet) and below lg there is no slot, and a block is simply open.
export type TDrawerSlot = {
  isFoldable: boolean;
  isFolded: boolean;
  // folds start animating only after the first measurement, so a page opening on folded blocks does not play them
  isAnimated: boolean;
  onToggle: () => void;
  // keep this block open while the drawer makes room (the Day note claims it once its text outgrows the room)
  onClaim: () => void;
  // the one-line reading shown in a folded header
  reading: ReactNode;
  bodyId: string;
  // px the body is cut to (with Show all), or null for the whole body
  cutLimit: number | null;
  // the body's fold wrapper and its natural content, measured by the slot
  foldRef: (element: HTMLElement | null) => void;
  contentRef: (element: HTMLElement | null) => void;
};

const noop = () => {};

const OPEN_BLOCK: TDrawerSlot = {
  isFoldable: false,
  isFolded: false,
  isAnimated: false,
  onToggle: noop,
  onClaim: noop,
  reading: '',
  bodyId: '',
  cutLimit: null,
  foldRef: noop,
  contentRef: noop,
};

export const DrawerSlotContext = createContext<TDrawerSlot>(OPEN_BLOCK);

export const useDrawerSlot = () => useContext(DrawerSlotContext);
