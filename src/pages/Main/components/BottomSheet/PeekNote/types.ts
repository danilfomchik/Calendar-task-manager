import {MotionValue} from 'motion/react';

export type TPeekNoteProps = {
  date: string;
  // Whether the sheet is open: the button is gone then, the pinned Day note takes over
  isOpen: boolean;
  // How far open the sheet is (0 collapsed to 1 open), so the button fades out in the first stretch of any opening
  progress: MotionValue<number>;
  // The collapsed sheet's visible height (px); the button sits in the bottom right corner of it
  peek: number;
};
