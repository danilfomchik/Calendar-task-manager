import EventSquare from '@/components/common/EventSquare';

import {TEventSquaresRowItemProps} from './types';

// decorative marker: the day cell is the tap target. A calendar stepped back (filtered out on Home, not the one in
// focus on the Calendars page) is a hollow square (shape, not only colour)
const EventSquaresRowItem = ({color, isDimmed}: TEventSquaresRowItemProps) => (
  <EventSquare color={color} isDimmed={isDimmed} className="size-1.5" />
);

export default EventSquaresRowItem;
