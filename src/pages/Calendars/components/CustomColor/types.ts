export type TCustomColorProps = {
  // the colour saved now (the calendar's, or the one the new calendar will get): the strips start from it
  color: string;
  // whose colour it is, for the controls' names ("Work", "the new calendar")
  name: string;
  // a valid colour typed, picked or let go on the strips: save it
  onPick: (color: string) => void;
  // an allowed colour on its way (dragged, typed), shown before it is saved; null once there is none
  onPreview: (color: string | null) => void;
  // 'inline': one 36px line beside the palette's strip of tiles (the hero from md), the two strips stacked between the
  // tile and the hex field; 'stacked': the panel's full width, the strips across it under the tile and field (the
  // hero's phone layer, the New calendar popover)
  layout?: 'inline' | 'stacked';
  // the surface it sits on, which the custom tile's ring stands off from, as the palette's (ColorPalette)
  surface?: 'base' | 'overlay';
};
