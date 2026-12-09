import {ReactNode, createContext, useContext} from 'react';

// What a block in the Details drawer knows about its own folding, given by its DrawerSlot. Outside the drawer (the
// phone Details sheet) and below lg there is no slot, and a block is simply open.
export type TDrawerSlot = {
  isFoldable: boolean;
  isFolded: boolean;
  // folds start animating only after the first render, so a page opening on folded blocks does not play them
  isAnimated: boolean;
  onToggle: () => void;
  // the one-line reading shown in a folded header
  reading: ReactNode;
  bodyId: string;
};

const noop = () => {};

const OPEN_BLOCK: TDrawerSlot = {
  isFoldable: false,
  isFolded: false,
  isAnimated: false,
  onToggle: noop,
  reading: '',
  bodyId: '',
};

export const DrawerSlotContext = createContext<TDrawerSlot>(OPEN_BLOCK);

export const useDrawerSlot = () => useContext(DrawerSlotContext);
