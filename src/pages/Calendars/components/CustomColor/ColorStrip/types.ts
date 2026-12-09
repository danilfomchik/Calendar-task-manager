export type TStripSample = {
  // the strip's colour at this point (`#rrggbb`)
  color: string;
  // whether a calendar may take it (getCalendarColorError); refused stretches are hatched
  isAllowed: boolean;
};

export type TColorStripProps = {
  // the slider's accessible name ("Hue, custom colour of Work")
  label: string;
  // where the thumb sits, 0 (left) to 1 (right)
  value: number;
  // the slider's value for assistive tech, in its own unit (degrees of hue, percent of lightness)
  valueNow: number;
  valueMin: number;
  valueMax: number;
  // what the value means in words ("Hue 280°, #8B5CF6")
  valueText: string;
  // evenly spaced from the left edge to the right one
  samples: TStripSample[];
  // the colour the thumb wears
  thumbColor: string;
  // one arrow press, and one Page Up / Down or Shift + arrow press, as a share of the strip
  step: number;
  bigStep: number;
  // 'inline': a 14px strip beside the palette's 36px tiles (two stack to their height); 'stacked': a 24px strip across
  // the width of a panel (the phone layer, the New calendar popover)
  layout: 'inline' | 'stacked';
  // the thumb moved (a drag, a press, a key)
  onChange: (value: number) => void;
  // the drag ended or the key was let go: save what the thumb is on
  onCommit: () => void;
};
