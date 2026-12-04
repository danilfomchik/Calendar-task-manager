import {useSelector} from 'react-redux';

import EventRow from '@/components/common/EventRow';
import {isEventDimmed} from '@/redux/myCalendars/helpers';
import {selectActiveCalendars} from '@/redux/myCalendars/selectors';
import {EVENT_ROW_FRAME_CLASS, EVENT_ROW_ITEM_CLASS} from '@/services/eventRowClasses';
import {getEventPosition} from '@/services/eventUtils';
import {cx} from '@/services/utils';

import {TEventRowListProps} from './types';

// A day's events as one framed list of Event rows (a strong rule above and below, hairlines between), the same in the
// Agenda panel, the Bottom sheet and the Day board. Rows are numbered in stored order once there are two or more (a
// lone "1" would only repeat the events total), and an event the Calendar filter leaves out stays as a Dimmed row.
const EventRowList = ({events, highlightedEventId = null, surface, className}: TEventRowListProps) => {
  const activeCalendars = useSelector(selectActiveCalendars);

  return (
    <ol aria-label="Events" className={cx(EVENT_ROW_FRAME_CLASS, className)}>
      {events.map((event, i) => (
        <li key={event.id} className={EVENT_ROW_ITEM_CLASS}>
          <EventRow
            event={event}
            position={getEventPosition(i, events.length)}
            isDimmed={isEventDimmed(activeCalendars, event.eventCalendar)}
            isHighlighted={event.id === highlightedEventId}
            surface={surface}
          />
        </li>
      ))}
    </ol>
  );
};

export default EventRowList;
