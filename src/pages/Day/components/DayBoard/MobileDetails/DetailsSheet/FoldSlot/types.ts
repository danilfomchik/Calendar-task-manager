import {ReactNode} from 'react';

export type TFoldSlotProps = {
  isFolded: boolean;
  onToggle: () => void;
  // unfold for good (Weather's Change, AI insight's Retry)
  onKeep: () => void;
  // the one-line reading a folded header shows
  reading: ReactNode;
  children: ReactNode;
};
