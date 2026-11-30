import {ReactNode} from 'react';

import {TBlockSize} from '@/pages/Day/components/DayBoard/drawerFolds';
import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

export type TDrawerSlotProps = {
  blockKey: TDetailKey;
  isFoldable: boolean;
  isFolded: boolean;
  isAnimated: boolean;
  cutLimit: number | null;
  reading: ReactNode;
  onToggle: (key: TDetailKey) => void;
  // the block asks to be kept open (the Day note, once its text outgrows the room)
  onKeep: (key: TDetailKey) => void;
  // the block's size, or null when it renders nothing
  onMeasure: (key: TDetailKey, size: TBlockSize | null) => void;
  children: ReactNode;
};
