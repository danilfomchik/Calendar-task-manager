import {ReactNode} from 'react';

export type TFoldBodyProps = {
  // classes for the content box (the framed blocks pad it; the Day note does not)
  contentClassName?: string;
  children: ReactNode;
};
