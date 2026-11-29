import {ReactNode} from 'react';

export type TFoldBodyProps = {
  // the block's name, heading the Show all popover
  title: ReactNode;
  // the popover's accessible name
  label: string;
  // classes for the content box (the framed blocks pad it; the Day note does not)
  contentClassName?: string;
  // false while the body handles its own limit (the Day note being written caps its field instead of being cut)
  canCut?: boolean;
  // what the popover shows; the body itself when not given
  popoverContent?: ReactNode;
  // told when the popover opens and closes (the Day note swaps its editor out meanwhile)
  onShowAllChange?: (isShowingAll: boolean) => void;
  children: ReactNode;
};
