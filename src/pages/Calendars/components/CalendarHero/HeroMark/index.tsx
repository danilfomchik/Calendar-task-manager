import {getContrastInk} from '@/services/calendars';

import {THeroMarkProps} from './types';

// The picked calendar's colour as a square mark beside its name (PRODUCT.md: calendar colour only on marks), so the
// name and its counts lead. From lg a tile with the name's first letter in the ink that reads on it; below lg, where
// the name sits over the month in one column, a plain 20px square centred on the name's first line, so the name is the
// one display element on the screen. Decorative: the colour's name is spelled out by the Colour row and caption.
const HeroMark = ({color, name}: THeroMarkProps) => (
  <span
    aria-hidden
    style={{color: getContrastInk(color)}}
    className="mt-3 flex size-5 shrink-0 items-end bg-(--calendar-color) transition-colors duration-100 motion-reduce:transition-none lg:mt-0 lg:size-16 lg:p-1.5">
    <span className="font-headline text-[2.25rem] leading-[0.8] font-extrabold uppercase max-lg:hidden">
      {name.trim().charAt(0)}
    </span>
  </span>
);

export default HeroMark;
