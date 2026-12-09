import ArrowDown from '@/components/ui/icons/ArrowDown';
import {getContrastInk} from '@/services/calendars';

import {TColorBlockProps} from './types';

// The colour block a swatch button wraps (the calendar rows', the New calendar row's): the calendar colour filling the
// button's slot, with a caret in the ink that passes 3:1 on that colour. Reads the colour from --calendar-color.
const ColorBlock = ({color}: TColorBlockProps) => (
  <span
    className="relative block size-full bg-(--calendar-color) transition-colors duration-100 motion-reduce:transition-none"
    style={{color: getContrastInk(color)}}>
    <span aria-hidden className="absolute right-1 bottom-1">
      <ArrowDown size="size-4" strokeWidth={2.5} />
    </span>
  </span>
);

export default ColorBlock;
