import {TStatusNameProps} from './types';

// A calendar name inside the Undo status sentence, in quotes: cut to one line with its full name in the tooltip (screen
// readers hear it whole)
const StatusName = ({name}: TStatusNameProps) => (
  <span title={name} className="inline-block max-w-[14ch] truncate align-bottom text-text sm:max-w-[24ch]">
    “{name}”
  </span>
);

export default StatusName;
