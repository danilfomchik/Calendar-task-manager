import {calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TEventSquareProps} from './types';

// Event square: the small square mark in its calendar's colour that stands for a single event (GLOSSARY.md). A Dimmed
// event's square is hollow (shape, not only colour). Decorative: its row or cell already names the event.
const EventSquare = ({color, isDimmed = false, className}: TEventSquareProps) => (
  <span
    aria-hidden
    style={calendarColorStyle(color)}
    className={cx(
      'block size-2 shrink-0 border border-(--calendar-color)',
      isDimmed ? 'bg-transparent' : 'bg-(--calendar-color)',
      className,
    )}
  />
);

export default EventSquare;
