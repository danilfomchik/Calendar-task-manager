import {useDetailItems} from '@/pages/Day/components/DayBoard/useDetailItems';

import DetailsSheet from './DetailsSheet';
import {TMobileDetailsProps} from './types';

// The day's details on phones: a Bottom sheet like Home's that peeks above Quick add as a strip (the day's lead block
// beside a chip per other block) and opens to all the blocks. On a free day Coming up is not among them (see
// useDetailItems): the board lists the upcoming days.
const MobileDetails = ({date}: TMobileDetailsProps) => {
  const items = useDetailItems(date).filter(item => item.isShown);

  return <DetailsSheet date={date} items={items} />;
};

export default MobileDetails;
