import {useCallback, useId, useMemo, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import CalendarOptionLabel from '@/components/common/CalendarOptionLabel';
import Dropdown from '@/components/common/inputs/Dropdown';
import CloseIcon from '@/components/ui/icons/CloseIcon';
import {deleteCalendarWithUndo} from '@/redux/myCalendars/actions';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {TCalendarKey} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {getCalendarName, toCalendarOptions, toEventCalendar} from '@/services/calendars';
import {NO_CALENDAR} from '@/services/constants';
import {formatEventsCount} from '@/services/dateUtils';
import {
  DANGER_ACTION_CLASS,
  FIELD_TRIGGER_CLASS,
  HAIRLINE_CONTROL_BASE_CLASS,
  HAIRLINE_CONTROL_CLASS,
} from '@/services/styles';
import {cx} from '@/services/utils';

import {CHOICE_CLASS} from './constants';
import {TDeleteCalendarDialogProps, TEventsChoice} from './types';

// The delete confirmation, shown in the Modal. An empty calendar gets one line; a calendar with events says how many
// and asks what happens to them: moved (chosen by default) to No calendar or another calendar, or deleted with it. The
// Delete button says where they go. Closing it any way but the Delete button deletes nothing; a delete can be undone
// from the page's Undo status.
const DeleteCalendarDialog = ({calendar, count, titleId, onClose, onDeleted}: TDeleteCalendarDialogProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const [choice, setChoice] = useState<TEventsChoice>('move');
  const [moveTo, setMoveTo] = useState<TCalendarKey>(NO_CALENDAR);
  const choiceName = useId();
  const moveLabelId = useId();

  // "No calendar" first, then the other calendars in their order (the event form's order)
  const moveOptions = useMemo(
    () => toCalendarOptions(calendars.filter(item => item.id !== calendar.id)),
    [calendars, calendar.id],
  );

  const moveOption = useCallback(
    (option: string) => <CalendarOptionLabel calendars={calendars} option={option} />,
    [calendars],
  );

  const handleDelete = () => {
    const keepsEvents = count > 0 && choice === 'move';
    const deleted = dispatch(
      deleteCalendarWithUndo({
        id: calendar.id,
        events: keepsEvents ? {kind: 'move', to: toEventCalendar(moveTo)} : {kind: 'delete'},
      }),
    );

    onClose();
    if (deleted) onDeleted?.(deleted);
  };

  const events = formatEventsCount(count);
  // "them" or, for a single event, "it"
  const pronoun = count === 1 ? 'it' : 'them';
  const moveTarget = moveTo === NO_CALENDAR ? 'No calendar' : `“${getCalendarName(calendars, moveTo)}”`;
  const deleteLabel =
    count === 0
      ? 'Delete calendar'
      : choice === 'delete'
        ? `Delete calendar and ${events}`
        : `Delete and move ${events} to ${moveTarget}`;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line py-3 pr-3 pl-5">
        <h2 id={titleId} className="flex min-w-0 items-center gap-2 text-h5">
          <CalendarDot color={calendar.color} className="size-3" />
          <span title={calendar.name} className="truncate">
            Delete “{calendar.name}”?
          </span>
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
          <p className="text-para-m wrap-anywhere text-text-muted md:text-para-s">“{calendar.name}” has no events.</p>
        ) : (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-para-m wrap-anywhere text-text-muted md:text-para-s">
              “{calendar.name}” has {events}. Choose what happens to {pronoun}:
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
                <span id={moveLabelId}>Move {pronoun} to</span>
              </label>
              <Dropdown
                options={moveOptions}
                selectedOption={moveTo}
                customOption={moveOption}
                labelledBy={moveLabelId}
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
              Delete {pronoun} with the calendar
            </label>
          </fieldset>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-line pt-4 max-sm:flex-col-reverse max-sm:items-stretch">
          <button type="button" onClick={onClose} className={cx(HAIRLINE_CONTROL_CLASS, 'justify-center')}>
            Cancel
          </button>
          {/* a long calendar name wraps the label instead of pushing the button off a phone screen */}
          <button
            type="button"
            onClick={handleDelete}
            className={cx(
              DANGER_ACTION_CLASS,
              'h-auto min-h-11 py-2 text-center wrap-anywhere md:h-auto md:min-h-9 md:py-1.5',
            )}>
            {deleteLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCalendarDialog;
