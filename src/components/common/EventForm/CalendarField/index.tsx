import {useId, useRef, useState} from 'react';
import {useController} from 'react-hook-form';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import Dropdown from '@/components/common/inputs/Dropdown';
import WarningIcon from '@/components/ui/icons/WarningIcon';
import CalendarNameField from '@/pages/Calendars/components/CalendarNameField';
import {TNameSubmitVia} from '@/pages/Calendars/components/CalendarNameField/types';
import {createCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError, pickNewCalendarColor} from '@/services/calendars';
import {cx} from '@/services/utils';

import {FIELD_TRIGGER_CLASS, NEW_CALENDAR_OPTION} from '../constants';
import {TCalendarFieldProps} from './types';

// The event form's calendar field. Picking "+ New calendar" swaps the dropdown for a focused name field beside the
// colour the calendar will get; Enter or leaving the field creates it (same name rules and colour as the Calendars
// page, added at the end of the list) and selects it for the event. The calendar is created at once, so cancelling the
// form keeps it. Esc, or leaving the field empty, goes back to the calendar chosen before.
const CalendarField = ({control, options, customOption}: TCalendarFieldProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const {field} = useController({name: 'eventCalendar', control});
  const [isNaming, setIsNaming] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const refusalId = useId();

  const stopNaming = (via?: TNameSubmitVia) => {
    setIsNaming(false);
    // a blur means focus has already gone elsewhere; otherwise it goes back to the dropdown
    if (via !== 'blur') requestAnimationFrame(() => wrapperRef.current?.querySelector('button')?.focus());
  };

  const handlePick = (option: string) => {
    if (option === NEW_CALENDAR_OPTION) {
      setRefusal(null);
      setIsNaming(true);
      return;
    }

    field.onChange(option);
  };

  const handleSubmit = (value: string, via: TNameSubmitVia) => {
    if (via === 'blur' && !value.trim()) {
      setRefusal(null);
      stopNaming(via);
      return;
    }

    const error = getCalendarNameError(calendars, value);
    setRefusal(error);

    if (error) {
      if (via === 'blur') stopNaming(via);
      return;
    }

    const {payload} = dispatch(createCalendar(value));
    field.onChange(payload.id);
    stopNaming(via);
  };

  return (
    <div ref={wrapperRef} className="flex flex-col">
      {isNaming ? (
        <div className="flex items-center gap-3">
          <CalendarDot color={pickNewCalendarColor(calendars)} />
          <div className="min-w-0 flex-1">
            <CalendarNameField
              label="New calendar name"
              errorId={refusal ? refusalId : undefined}
              onSubmit={handleSubmit}
              onCancel={() => {
                setRefusal(null);
                stopNaming();
              }}
            />
          </div>
        </div>
      ) : (
        // remounted after naming, so it shows the calendar now selected
        <Dropdown
          options={options}
          selectedOption={field.value}
          onChange={handlePick}
          customOption={customOption}
          triggerClassName={FIELD_TRIGGER_CLASS}
        />
      )}

      {/* why a name was refused: text with a warning icon, never colour alone; the live region stays mounted */}
      <p
        id={refusalId}
        role="status"
        className={cx('flex items-center gap-1.5 text-caption text-danger', refusal && 'mt-1.5')}>
        {refusal && (
          <>
            <span className="shrink-0">
              <WarningIcon size="size-4" />
            </span>
            {refusal}
          </>
        )}
      </p>
    </div>
  );
};

export default CalendarField;
