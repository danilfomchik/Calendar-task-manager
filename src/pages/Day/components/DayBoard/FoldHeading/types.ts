import {ReactNode} from 'react';

export type TFoldHeadingProps = {
  // the block's name
  title: ReactNode;
  // the quieter detail beside it while open (the Weather's place)
  meta?: ReactNode;
  // classes for the heading element, so a block keeps its own label style
  className?: string;
  id?: string;
};
