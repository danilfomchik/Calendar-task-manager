import {useId, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import CalendarNameField from '@/components/common/CalendarNameField';
import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import Modal from '@/components/common/Modal';
import NameRefusal from '@/components/common/NameRefusal';
import DeleteIcon from '@/components/ui/icons/DeleteIcon';
import {useOpeningItem} from '@/hooks/useOpeningItem';
import {CALENDAR_ROW_ATTRIBUTE} from '@/pages/Calendars/useCalendarReorder';
import {renameCalendar} from '@/redux/myCalendars/myCalendarsSlice';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError} from '@/services/calendars';
import {formatEventsCount} from '@/services/dateUtils';
import {HAIRLINE_CONTROL_BASE_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import ColorSwatch from './ColorSwatch';
import DeleteCalendarDialog from './DeleteCalendarDialog';
import ReorderHandle from './ReorderHandle';
import {TCalendarRowProps} from './types';

// One calendar on the Calendars page: its drag handle (useCalendarReorder), its swatch (the palette), its name (click
// to rename in place) and its events across all dates, then its delete control, which opens the delete confirmation.
// A refused name goes back to the previous one and says why under the row.
const CalendarRow = ({calendar, count, reorder}: TCalendarRowProps) => {
  const dispatch = useAppDispatch();
  const calendars = useSelector(selectCalendarsList);
  const [isEditing, setIsEditing] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const nameButtonRef = useRef<HTMLButtonElement>(null);
  const refusalId = useId();
  const deleteTitleId = useId();
  const {ref: deleteDialogRef, isOpen: isDeleting, handleOpen: openDelete, handleClose} = useOpeningItem();
  const closeDelete = () => handleClose();

  const stopEditing = (via?: TNameSubmitVia) => {
    setIsEditing(false);
    // Enter and Esc keep the user in the row; after a blur focus has already gone where they sent it
    if (via !== 'blur') requestAnimationFrame(() => nameButtonRef.current?.focus());
  };

  const handleSubmit = (value: string, via: TNameSubmitVia) => {
    const error = value.trim() === calendar.name ? null : getCalendarNameError(calendars, value, calendar.id);

    if (!error && value.trim() !== calendar.name) dispatch(renameCalendar({id: calendar.id, name: value}));

    setRefusal(error && `${error} Kept “${calendar.name}”.`);
    stopEditing(via);
  };

  const {offsetY, isDragged, isDragging} = reorder;

  return (
    <li
      {...{[CALENDAR_ROW_ATTRIBUTE]: ''}}
      style={offsetY ? {transform: `translateY(${offsetY}px)`} : undefined}
      className={cx(
        'relative border-b border-line bg-surface-base',
        isDragging && !isDragged && 'motion-safe:transition-transform motion-safe:duration-150',
        isDragged && 'z-10 bg-surface-raised outline outline-line-strong',
      )}>
      <div className="flex min-h-14 items-center gap-2 pr-3 md:min-h-12">
        <ReorderHandle name={calendar.name} reorder={reorder} />
        <ColorSwatch calendar={calendar} />

        <div className="min-w-0 flex-1">
          {isEditing ? (
            <CalendarNameField
              defaultValue={calendar.name}
              label={`Name of ${calendar.name}`}
              onSubmit={handleSubmit}
              onCancel={() => stopEditing()}
            />
          ) : (
            <button
              ref={nameButtonRef}
              type="button"
              aria-label={`Rename ${calendar.name}`}
              aria-describedby={refusal ? refusalId : undefined}
              onClick={() => {
                setRefusal(null);
                setIsEditing(true);
              }}
              className="flex h-11 w-full min-w-0 cursor-text items-center px-2 text-left text-para-m text-text transition-colors hover:bg-surface-raised md:h-9">
              <span className="truncate">{calendar.name}</span>
            </button>
          )}
        </div>

        <span className="shrink-0 text-caption text-text-faint tabular-nums">{formatEventsCount(count)}</span>

        <button
          type="button"
          aria-label={`Delete ${calendar.name}`}
          title="Delete calendar"
          onClick={openDelete}
          className={cx(
            HAIRLINE_CONTROL_BASE_CLASS,
            'flex size-11 shrink-0 border-transparent hover:border-danger/40 hover:text-danger md:size-9',
          )}>
          <DeleteIcon size="size-4" aria-hidden />
        </button>
      </div>

      <NameRefusal id={refusalId} message={refusal} className={cx('pl-28 md:pl-22', refusal && 'pb-2.5')} />

      {isDeleting && (
        <Modal refItem={deleteDialogRef} labelledBy={deleteTitleId} onClose={closeDelete}>
          <DeleteCalendarDialog calendar={calendar} count={count} titleId={deleteTitleId} onClose={closeDelete} />
        </Modal>
      )}
    </li>
  );
};

export default CalendarRow;
