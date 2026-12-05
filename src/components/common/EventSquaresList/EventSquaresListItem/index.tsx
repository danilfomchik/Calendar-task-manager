import EventSquare from '@/components/common/EventSquare';

import {TEventSquaresListItemProps} from './types';

// decorative marker: the day cell is the tap target. A filtered-out calendar is a hollow square (shape, not only colour)
const EventSquaresListItem = ({color, isDimmed}: TEventSquaresListItemProps) => (
  <EventSquare color={color} isDimmed={isDimmed} className="size-1.5" />
);

export default EventSquaresListItem;
