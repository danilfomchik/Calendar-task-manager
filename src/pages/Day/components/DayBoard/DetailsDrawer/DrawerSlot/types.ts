import {ReactNode} from 'react';

import {TDetailKey} from '../../MobileDetails/types';
import {TBlockSize} from '../../drawerFolds';

export type TDrawerSlotProps = {
  blockKey: TDetailKey;
  isFoldable: boolean;
  isFolded: boolean;
  isAnimated: boolean;
  cutLimit: number | null;
  reading: string;
  onToggle: (key: TDetailKey) => void;
  // the block was focused or pressed
  onTouch: (key: TDetailKey) => void;
  // the block's size, or null when it renders nothing
  onMeasure: (key: TDetailKey, size: TBlockSize | null) => void;
  children: ReactNode;
};
