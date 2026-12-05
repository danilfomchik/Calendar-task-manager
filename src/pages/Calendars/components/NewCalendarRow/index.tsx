import {useId, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import PlusIcon from '@/components/ui/icons/PlusIcon';
import {createCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError, pickNewCalendarColor} from '@/services/calendars';

import CalendarNameField from '../CalendarNameField';
import {TNameSubmitVia} from '../CalendarNameField/types';
import NameRefusal from '../NameRefusal';

// "+ New calendar" at the end of the list: it turns into a focused name field beside the colour the calendar will get.
// Enter or leaving the field creates it at the end of the list. A refused name on Enter keeps the field open with the
// reason; leaving an empty field just closes it.
const NewCalendarRow = () => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const [isAdding, setIsAdding] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const refusalId = useId();

  const stopAdding = (via?: TNameSubmitVia) => {
    setIsAdding(false);
    if (via !== 'blur') requestAnimationFrame(() => addButtonRef.current?.focus());
  };

  const handleSubmit = (value: string, via: TNameSubmitVia) => {
    if (via === 'blur' && !value.trim()) {
      setRefusal(null);
      stopAdding(via);
      return;
    }

    const error = getCalendarNameError(calendars, value);
    setRefusal(error);

    if (error) {
      if (via === 'blur') stopAdding(via);
      return;
    }

    dispatch(createCalendar(value));
    stopAdding(via);
  };

  return (
    <li className="border-b border-line">
      {isAdding ? (
        <div className="flex min-h-14 items-center gap-2 pr-3 pl-13 md:min-h-12 md:pl-9">
          <span className="flex size-11 shrink-0 items-center justify-center md:size-9">
            <CalendarDot color={pickNewCalendarColor(calendars)} className="size-3" />
          </span>
          <div className="min-w-0 flex-1">
            <CalendarNameField
              label="New calendar name"
              errorId={refusal ? refusalId : undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setRefusal(null);
                stopAdding();
              }}
            />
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

      <NameRefusal id={refusalId} message={refusal} />
    </li>
  );
};

export default NewCalendarRow;
