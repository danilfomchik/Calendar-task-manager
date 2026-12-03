import WeatherGlyph from '@/pages/Day/components/DayBoard/Weather/WeatherGlyph';

import {TFoldedReadingProps} from './types';

// A folded block's one-line reading. Weather draws its sky as a small glyph beside the figures, and names it only for
// screen readers; the other blocks read as plain text.
const FoldedReading = ({item}: TFoldedReadingProps) =>
  item.glyph ? (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <WeatherGlyph kind={item.glyph.sky} size="sm" />
      <span aria-hidden className="truncate tabular-nums">
        {item.glyph.figures}
      </span>
      <span className="sr-only">{item.summary.long}</span>
    </span>
  ) : (
    item.summary.long
  );

export default FoldedReading;
