import {ReactNode} from 'react';

import {TCalendarId} from '@/redux/myCalendars/types';

export type TColorPaletteProps = {
  // the listbox's accessible name ("Colour of Work", "Colour of the new calendar")
  label: string;
  // the saved colour: marked as picked, and the palette's one tab stop
  selectedColor: string;
  // the colour shown while no tile is pointed at or focused (a custom colour being previewed); defaults to
  // selectedColor
  shownColor?: string;
  // a calendar not to name in "Used by" (the one being coloured); null for a calendar not yet made
  ownId: TCalendarId | null;
  // a click, Enter or Space on a colour
  onPick: (color: string) => void;
  // the colour pointed at or focused, null when none is
  onPreview?: (color: string | null) => void;
  // move focus to the picked colour on mount (the palette in a popover)
  isFocusedOnMount?: boolean;
  // the tiles share the full width (six to a row, 44px tall) instead of keeping their square size: the hero's phone
  // layer, which would otherwise leave a strip empty at the right
  isFluid?: boolean;
  // the surface the palette sits on, which the picked tile's ring stands off from: the page ('base'), or a raised panel
  // over it ('overlay': the New calendar row's popover, the hero's phone layer)
  surface?: 'base' | 'overlay';
  // more controls on the tiles' line (the hero's custom colour)
  children?: ReactNode;
};
