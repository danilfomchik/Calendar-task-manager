import {useRef, useState} from 'react';

import CalendarDot from '@/components/common/CalendarDot';
import CalendarNameField from '@/components/common/CalendarNameField';
import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {useNewCalendarName} from '@/components/common/CalendarNameField/useNewCalendarName';
import NameRefusal from '@/components/common/NameRefusal';
import PlusIcon from '@/components/ui/icons/PlusIcon';
import {cx} from '@/services/utils';

// "+ New calendar" at the end of the list: it turns into a focused name field beside the colour the calendar will get.
// Enter or leaving the field creates it at the end of the list (useNewCalendarName).
const NewCalendarRow = () => {
  const [isAdding, setIsAdding] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const stopAdding = (via?: TNameSubmitVia) => {
    setIsAdding(false);
    if (via !== 'blur') requestAnimationFrame(() => addButtonRef.current?.focus());
  };

  const {color, refusal, refusalId, fieldProps} = useNewCalendarName(stopAdding);

  return (
    <li className="border-b border-line">
      {isAdding ? (
        <div className="flex min-h-14 items-center gap-2 pr-3 pl-13 md:min-h-12 md:pl-9">
          <span className="flex size-11 shrink-0 items-center justify-center md:size-9">
            <CalendarDot color={color} className="size-3" />
          </span>
          <div className="min-w-0 flex-1">
            <CalendarNameField {...fieldProps} />
          </div>
        </div>
      ) : (
        <button
          ref={addButtonRef}
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex min-h-14 w-full cursor-pointer items-center gap-2 pr-3 pl-13 text-left text-para-m text-text-muted transition-colors hover:bg-surface-raised hover:text-text md:min-h-12 md:pl-9">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center md:size-9">
            <PlusIcon size="size-4" />
          </span>
          <span className="px-2">New calendar</span>
        </button>
      )}

      <NameRefusal id={refusalId} message={refusal} className={cx('pl-28 md:pl-22', refusal && 'pb-2.5')} />
    </li>
  );
};

export default NewCalendarRow;
