import WarningIcon from '@/components/ui/icons/WarningIcon';
import {cx} from '@/services/utils';

import {TNameRefusalProps} from './types';

// Why a calendar name was refused, under its field: rose text with a warning icon (never colour alone), announced
// politely as it appears. The live region stays mounted (empty) so the announcement isn't lost. The caller places it
// (indent, and spacing while a message shows).
const NameRefusal = ({id, message, className}: TNameRefusalProps) => (
  <p id={id} role="status" className={cx('flex items-center gap-1.5 text-caption text-danger', className)}>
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
