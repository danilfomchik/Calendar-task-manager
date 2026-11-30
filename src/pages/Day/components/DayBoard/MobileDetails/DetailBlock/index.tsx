import {DETAIL_BLOCKS} from '@/pages/Day/components/DayBoard/detailBlocks';

import {TDetailBlockProps} from './types';

// The same components the desktop drawer shows, by the key a sheet item carries
const DetailBlock = ({date, kind}: TDetailBlockProps) => {
  const Block = DETAIL_BLOCKS[kind];

  return <Block date={date} />;
};

export default DetailBlock;
