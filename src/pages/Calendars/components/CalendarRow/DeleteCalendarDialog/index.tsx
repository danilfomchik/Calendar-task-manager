import {useCallback, useId, useMemo, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import {FIELD_TRIGGER_CLASS} from '@/components/common/EventForm/constants';
import Dropdown from '@/components/common/inputs/Dropdown';
import CloseIcon from '@/components/ui/icons/CloseIcon';
import {deleteCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {TCalendarKey} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {getCalendarColor, getCalendarName, toEventCalendar} from '@/services/calendars';
import {NO_CALENDAR} from '@/services/constants';
import {formatEventsCount} from '@/services/dateUtils';
import {HAIRLINE_CONTROL_BASE_CLASS, HAIRLINE_CONTROL_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import {CHOICE_CLASS, DANGER_ACTION_CLASS} from './constants';
import {TDeleteCalendarDialogProps, TEventsChoice} from './types';

// The delete confirmation, shown in the Modal. An empty calendar gets one line; a calendar with events says how many
// and offers moving them (chosen by default) to No calendar or another calendar, or deleting them with it. Closing it
// any way but the Delete button deletes nothing.
const DeleteCalendarDialog = ({calendar, count, titleId, onClose}: TDeleteCalendarDialogProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const [choice, setChoice] = useState<TEventsChoice>('move');
  const [moveTo, setMoveTo] = useState<TCalendarKey>(NO_CALENDAR);
  const choiceName = useId();

  // "No calendar" first, then the other calendars in their order (the event form's order)
  const moveOptions = useMemo(
    () => [NO_CALENDAR, ...calendars.filter(item => item.id !== calendar.id).map(item => item.id)],
    [calendars, calendar.id],
  );

  const moveOption = useCallback(
    (option: string) => {
      const calendarId = toEventCalendar(option);

      return (
        <span className="flex w-full items-center gap-2">
          <CalendarDot color={getCalendarColor(calendars, calendarId)} />
          <span className="truncate">{getCalendarName(calendars, calendarId)}</span>
        </span>
      );
    },
    [calendars],
  );

  const handleDelete = () => {
    const keepsEvents = count > 0 && choice === 'move';

    dispatch(
      deleteCalendar({
        id: calendar.id,
        events: keepsEvents ? {kind: 'move', to: toEventCalendar(moveTo)} : {kind: 'delete'},
      }),
    );
    onClose();
  };

  const deletesEvents = count > 0 && choice === 'delete';

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line py-3 pr-3 pl-5">
        <h2 id={titleId} className="min-w-0 truncate text-h5">
          Delete “{calendar.name}”?
        </h2>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          onClick={onClose}
          className={cx(HAIRLINE_CONTROL_BASE_CLASS, 'flex size-11 shrink-0 md:size-9')}>
          <CloseIcon size="size-4" />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-5">
        {count === 0 ? (
          <p className="text-para-m text-text-muted md:text-para-s">“{calendar.name}” has no events.</p>
        ) : (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-para-m text-text-muted md:text-para-s">
              “{calendar.name}” has {formatEventsCount(count)}.
            </legend>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <label className={CHOICE_CLASS}>
                <input
                  type="radio"
                  name={choiceName}
                  checked={choice === 'move'}
                  onChange={() => setChoice('move')}
                  className="size-4 accent-action"
                />
                Move events to
              </label>
              <Dropdown
                options={moveOptions}
                selectedOption={moveTo}
                customOption={moveOption}
                onChange={option => {
                  setMoveTo(option);
                  setChoice('move');
                }}
                wrapperClassName="min-w-0 flex-1 basis-40"
                triggerClassName={FIELD_TRIGGER_CLASS}
              />
            </div>

            <label className={CHOICE_CLASS}>
              <input
                type="radio"
                name={choiceName}
                checked={choice === 'delete'}
                onChange={() => setChoice('delete')}
                className="size-4 accent-action"
              />
              Delete calendar and events
            </label>
          </fieldset>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4 max-sm:flex-col-reverse max-sm:items-stretch">
          <button type="button" onClick={onClose} className={cx(HAIRLINE_CONTROL_CLASS, 'justify-center')}>
            Cancel
          </button>
          <button type="button" onClick={handleDelete} className={DANGER_ACTION_CLASS}>
            {deletesEvents ? `Delete calendar and ${formatEventsCount(count)}` : 'Delete calendar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCalendarDialog;
