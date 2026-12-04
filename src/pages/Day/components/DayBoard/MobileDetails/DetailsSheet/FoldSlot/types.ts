import {ReactNode} from 'react';

export type TFoldSlotProps = {
  isFolded: boolean;
  onToggle: () => void;
  // the one-line reading a folded header shows
  reading: ReactNode;
  children: ReactNode;
};
