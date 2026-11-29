import {useDetailItems} from '@/pages/Day/components/DayBoard/useDetailItems';

import DetailsSheet from './DetailsSheet';
import {TMobileDetailsProps} from './types';

// The day's details on phones: a Bottom sheet like Home's that peeks above Quick add as a ticker of four readings
// (Weather, Next, About, Note) and opens to all four blocks, the ticker becoming its jump bar.
const MobileDetails = ({date}: TMobileDetailsProps) => {
  const items = useDetailItems(date).filter(item => item.isShown);

  return <DetailsSheet date={date} items={items} />;
};

export default MobileDetails;
