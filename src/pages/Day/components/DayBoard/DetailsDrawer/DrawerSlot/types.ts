import {ReactNode} from 'react';

import {TDetailKey} from '@/pages/Day/components/DayBoard/types';

export type TDrawerSlotProps = {
  blockKey: TDetailKey;
  isFoldable: boolean;
  isFolded: boolean;
  isAnimated: boolean;
  reading: ReactNode;
  onToggle: (key: TDetailKey) => void;
  children: ReactNode;
};
