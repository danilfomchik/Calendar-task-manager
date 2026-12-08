import {useRef, useState} from 'react';
import {useController} from 'react-hook-form';

import CalendarDot from '@/components/common/CalendarDot';
import CalendarNameField from '@/components/common/CalendarNameField';
import {returnFocusAfterNaming} from '@/components/common/CalendarNameField/returnFocus';
import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {useNewCalendarName} from '@/components/common/CalendarNameField/useNewCalendarName';
import NameRefusal from '@/components/common/NameRefusal';
import Dropdown from '@/components/common/inputs/Dropdown';
import {FIELD_TRIGGER_CLASS} from '@/services/styles';

import {NEW_CALENDAR_OPTION} from '../constants';
import {TCalendarFieldProps} from './types';

// The event form's calendar field. Picking "+ New calendar" swaps the dropdown for a focused name field beside the
// colour the calendar will get; Enter or leaving the field creates it (same name rules and colour as the Calendars
// page, added at the end of the list) and selects it for the event. The calendar is created at once, so cancelling the
// form keeps it. Esc, or leaving the field empty, goes back to the calendar chosen before.
const CalendarField = ({control, options, customOption, labelledBy}: TCalendarFieldProps) => {
  const {field} = useController({name: 'eventCalendar', control});
  const [isNaming, setIsNaming] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const stopNaming = (via?: TNameSubmitVia) => {
    setIsNaming(false);
    // back to the dropdown's trigger, which Dropdown doesn't expose a ref to
    returnFocusAfterNaming(via, () => wrapperRef.current?.querySelector('button'));
  };

  const {color, refusal, refusalId, clearRefusal, fieldProps} = useNewCalendarName(stopNaming, field.onChange);

  const handlePick = (option: string) => {
    if (option === NEW_CALENDAR_OPTION) {
      clearRefusal();
      setIsNaming(true);
      return;
    }

    field.onChange(option);
  };

  return (
    <div ref={wrapperRef} className="flex flex-col">
      {isNaming ? (
        <div className="flex items-center gap-3">
          <CalendarDot color={color} />
          <div className="min-w-0 flex-1">
            <CalendarNameField {...fieldProps} />
          </div>
        </div>
      ) : (
        // remounted after naming, so it shows the calendar now selected
        <Dropdown
          options={options}
          selectedOption={field.value}
          onChange={handlePick}
          customOption={customOption}
          labelledBy={labelledBy}
          triggerClassName={FIELD_TRIGGER_CLASS}
        />
      )}

      <NameRefusal id={refusalId} message={refusal} className={refusal ? 'mt-1.5' : undefined} />
    </div>
  );
};

export default CalendarField;
