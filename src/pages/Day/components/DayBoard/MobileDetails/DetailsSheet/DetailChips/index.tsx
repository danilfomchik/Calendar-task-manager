import DetailChip from './DetailChip';
import {TDetailChipsProps} from './types';

// The Details sheet strip's chips, one per block other than the lead, at the strip's right edge
const DetailChips = ({items, blockId, onOpen}: TDetailChipsProps) => (
  <ul aria-label="Other details" className="flex shrink-0 border-l border-line-strong/70">
    {items.map(item => (
      <li key={item.key} className="flex">
        <DetailChip item={item} controlsId={blockId(item.key)} onOpen={opener => onOpen(item.key, opener)} />
      </li>
    ))}
  </ul>
);

export default DetailChips;
