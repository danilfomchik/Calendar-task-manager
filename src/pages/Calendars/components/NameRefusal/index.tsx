import WarningIcon from '@/components/ui/icons/WarningIcon';
import {cx} from '@/services/utils';

import {TNameRefusalProps} from './types';

// Why a calendar name was refused, under its row: rose text with a warning icon (never colour alone), announced
// politely as it appears. The live region stays mounted (empty) so the announcement isn't lost.
const NameRefusal = ({id, message}: TNameRefusalProps) => (
  <p
    id={id}
    role="status"
    className={cx('flex items-center gap-1.5 pl-15 text-caption text-danger md:pl-13', message && 'pb-2.5')}>
    {message && (
      <>
        <span className="shrink-0">
          <WarningIcon size="size-4" />
        </span>
        {message}
      </>
    )}
  </p>
);

export default NameRefusal;
