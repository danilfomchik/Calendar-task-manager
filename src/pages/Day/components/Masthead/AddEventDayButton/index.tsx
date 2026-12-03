import PlusIcon from '@/components/ui/icons/PlusIcon';
import {useOpenEventForm} from '@/hooks/useOpenEventForm';
import {formatDay} from '@/services/dateUtils';
import {PRIMARY_ACTION_CLASS} from '@/services/styles';

import {TAddEventDayButtonProps} from './types';

// Home's green Add event, bound to the Viewed day instead of the selected date.
// `compact` is the mobile 44px green square in the Masthead (no floating button over the board); its name says which
// day it adds to, since the plus alone does not.
const AddEventDayButton = ({date, compact = false}: TAddEventDayButtonProps) => {
  const {openCreate} = useOpenEventForm();

  const handleOpen = () => openCreate(date);

  if (compact) {
    return (
      <button
        type="button"
        aria-label={`Add event to ${formatDay(date)}`}
        title="Add event with details"
        onClick={handleOpen}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center bg-action text-action-ink transition-[filter] hover:brightness-110 active:brightness-90">
        <PlusIcon size="size-5" strokeWidth={2} aria-hidden />
      </button>
    );
  }

  return (
    <button type="button" onClick={handleOpen} className={PRIMARY_ACTION_CLASS}>
      <PlusIcon size="size-4" aria-hidden />
      Add with details
    </button>
  );
};

export default AddEventDayButton;
