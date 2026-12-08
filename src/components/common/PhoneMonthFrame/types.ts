import {HTMLAttributes, ReactNode} from 'react';

import {TDirection} from '@/services/dateUtils';

export type TPhoneMonthFrameProps = {
  // the month shown, 'YYYY-MM': it keys the slide (so a new month slides in) and is the month the empty note checks
  monthKey: string;
  onSwipe: (direction: TDirection) => void;
  // the six weeks' grid, on the slide and on its fallback
  gridClassName: string;
  // the frame's own attributes: Home's grid role and label, the arrow keys, a page's tap guards
  frameProps?: HTMLAttributes<HTMLDivElement>;
  className?: string;
  // the days (or the grid rows holding them)
  children: ReactNode;
};
