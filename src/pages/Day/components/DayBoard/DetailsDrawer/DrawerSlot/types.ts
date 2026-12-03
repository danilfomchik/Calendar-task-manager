import {ReactNode} from 'react';

import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

export type TDrawerSlotProps = {
  blockKey: TDetailKey;
  isFoldable: boolean;
  isFolded: boolean;
  isAnimated: boolean;
  reading: ReactNode;
  onToggle: (key: TDetailKey) => void;
  // keep the block open on this day (AI insight's Retry)
  onKeep: (key: TDetailKey) => void;
  children: ReactNode;
};
