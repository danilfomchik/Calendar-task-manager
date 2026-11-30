import {useBoardEvents} from '@/pages/Day/components/DayBoard/useBoardEvents';
import {useDetailItems} from '@/pages/Day/components/DayBoard/useDetailItems';

import DetailsSheet from './DetailsSheet';
import {TMobileDetailsProps} from './types';

// The day's details on phones: a Bottom sheet like Home's that peeks above Quick add as a ticker of four readings
// (Weather, Next, About, Note) and opens to all four blocks, the ticker becoming its jump bar.
const MobileDetails = ({date}: TMobileDetailsProps) => {
  // A free day's board already leads on to what is coming (Next event, After that), so the sheet leaves Coming up out
  // rather than list the same days twice
  const isFreeDay = useBoardEvents(date).length === 0;
  const items = useDetailItems(date).filter(item => item.isShown && !(isFreeDay && item.key === 'comingUp'));

  return <DetailsSheet date={date} items={items} />;
};

export default MobileDetails;
