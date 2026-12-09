import {MotionValue} from 'motion/react';

export type TPreviewCueProps = {
  // the sheet's open progress (Sheet api), 0 at the peek and 1 open
  progress: MotionValue<number>;
  // the preview's visible part of the collapsed sheet, below the strip (px)
  top: number;
  height: number;
};
