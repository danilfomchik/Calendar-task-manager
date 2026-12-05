import {yupResolver} from '@hookform/resolvers/yup';
import moment from 'moment';
import {useCallback, useId, useMemo, useState} from 'react';
import {FormProvider, SubmitHandler, useForm} from 'react-hook-form';
import {useSelector} from 'react-redux';

import CalendarDot from '@/components/common/CalendarDot';
import DropdownControl from '@/components/common/formInputs/DropdownControl';
import InputControl from '@/components/common/formInputs/InputControl';
import TextareaControl from '@/components/common/formInputs/TextareaControl';
import CloseIcon from '@/components/ui/icons/CloseIcon';
import DeleteIcon from '@/components/ui/icons/DeleteIcon';
import PlusIcon from '@/components/ui/icons/PlusIcon';
import {selectDay, selectMonth, selectYear} from '@/redux/date/selectors';
import {addEvent, deleteEvent, editEvent} from '@/redux/events/eventsSlice';
import {selectCalendarsList, selectNewEventCalendar} from '@/redux/myCalendars/selectors';
import {useAppDispatch} from '@/redux/store';
import {
  getCalendarColor,
  getCalendarName,
  toCalendarKey,
  toEventCalendar,
  toExistingEventCalendar,
} from '@/services/calendars';
import {EVENT_FORM_TITLE_ID, NO_CALENDAR} from '@/services/constants';
import {createDate, formatDate, getDays, getMonthsOptions, getYearsOptions} from '@/services/dateUtils';
import {createEventObj, editEventObj} from '@/services/eventUtils';
import {
  FIELD_TRIGGER_CLASS,
  HAIRLINE_CONTROL_BASE_CLASS,
  HAIRLINE_CONTROL_CLASS,
  PRIMARY_ACTION_CLASS,
} from '@/services/styles';
import {cx} from '@/services/utils';
import {FormActionType} from '@/types/eventFormTypes';

import CalendarField from './CalendarField';
import {DELETE_ACTION_CLASS, NEW_CALENDAR_OPTION} from './constants';
import {validation} from './form';
import {TEventFormProps, TFormValues} from './types';

const EventForm = ({actionType = FormActionType.create, event, date, handleModalClose}: TEventFormProps) => {
  const dispatch = useAppDispatch();
  const year = useSelector(selectYear);
  const month = useSelector(selectMonth);
  const day = useSelector(selectDay);
  const calendarsList = useSelector(selectCalendarsList);
  const newEventCalendar = useSelector(selectNewEventCalendar);

  const defaultValues = {
    eventTitle: event?.title ?? '',
    eventDescription: event?.description ?? '',
    eventYear: formatDate(moment(event?.date || date), 'YYYY') || year || '',
    eventMonth: formatDate(moment(event?.date || date), 'MMMM') || month || '',
    eventDay: formatDate(moment(event?.date || date), 'D') || (day ? String(Number(day)) : ''),
    // the field holds a calendar id or NO_CALENDAR; a new event starts on the shared default (selectNewEventCalendar)
    eventCalendar: toCalendarKey(event ? event.eventCalendar : newEventCalendar),
  };

  const methods = useForm<TFormValues>({
    resolver: yupResolver(validation),
    defaultValues,
    mode: 'onSubmit',
    shouldUnregister: false,
  });

  const {
    control,
    handleSubmit,
    watch,
    formState: {isDirty},
  } = methods;

  const titleId = useId();
  const descriptionId = useId();
  // with no day chosen (and no event to take one from) the date pickers start open
  const [isPickingDate, setIsPickingDate] = useState(!date && !event);

  const formYearValue = watch('eventYear');
  const formMonthValue = watch('eventMonth');

  const yearsOptions = useMemo(() => getYearsOptions(), []);
  const monthsOptions = useMemo(() => getMonthsOptions(), []);
  const daysOptions = useMemo(
    () => getDays(formYearValue || '', formMonthValue || ''),
    [formYearValue, formMonthValue],
  );
  // "No calendar" first, then the calendars in their order, ending with "+ New calendar"
  const calendarOptions = useMemo(
    () => [NO_CALENDAR, ...calendarsList.map(calendar => calendar.id), NEW_CALENDAR_OPTION],
    [calendarsList],
  );

  const handleCreateEvent = (eventData: TFormValues) => {
    const {eventTitle, eventYear, eventMonth, eventDay, eventDescription, eventCalendar} = eventData;

    const newEvent = createEventObj({
      title: eventTitle,
      date: createDate(+eventYear, eventMonth, +eventDay),
      description: eventDescription,
      eventCalendar: toExistingEventCalendar(calendarsList, eventCalendar),
    });

    dispatch(addEvent(newEvent));
  };

  const handleEditEvent = (eventData: TFormValues) => {
    const {eventTitle, eventYear, eventMonth, eventDay, eventDescription, eventCalendar} = eventData;

    const editedEvent = editEventObj({
      event,
      updatedEvent: {
        title: eventTitle,
        date: createDate(+eventYear, eventMonth, +eventDay),
        description: eventDescription,
        eventCalendar: toExistingEventCalendar(calendarsList, eventCalendar),
      },
    });

    dispatch(editEvent({oldEvent: event!, newEvent: editedEvent}));
  };

  // Delete lives here rather than on the list rows, so it is never one stray tap away; same action, so persistence and the
  // calendar counts follow as before
  const handleDeleteEvent = () => {
    dispatch(deleteEvent(event!));
    handleModalClose();
  };

  const onSubmit: SubmitHandler<TFormValues> = eventData => {
    if (actionType === 'create') {
      handleCreateEvent(eventData);
    } else {
      handleEditEvent(eventData);
    }

    handleModalClose();
  };

  // options are calendar ids or NO_CALENDAR, shown as the Calendar dot (ink for No calendar) and name, then the
  // "+ New calendar" action
  const customEventCalendarOption = useCallback(
    (option: string) => {
      if (option === NEW_CALENDAR_OPTION) {
        return (
          <span className="flex w-full items-center gap-2 text-text-muted">
            <PlusIcon size="size-3" />
            <span>New calendar</span>
          </span>
        );
      }

      const calendarId = toEventCalendar(option);

      return (
        <span className="flex w-full items-center gap-2">
          <CalendarDot color={getCalendarColor(calendarsList, calendarId)} />
          <span>{getCalendarName(calendarsList, calendarId)}</span>
        </span>
      );
    },
    [calendarsList],
  );

  const isEdit = actionType === FormActionType.edit;
  const formDay = watch('eventDay');
  const pickedDate = moment(`${formYearValue}-${formMonthValue}-${formDay}`, 'YYYY-MMMM-D');

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line py-3 pr-3 pl-5">
        <h2 id={EVENT_FORM_TITLE_ID} className="text-h5">
          {isEdit ? 'Edit event' : 'New event'}
        </h2>
        <button
          type="button"
          aria-label="Close"
          title="Close"
          onClick={handleModalClose}
          className={cx(HAIRLINE_CONTROL_BASE_CLASS, 'flex size-11 md:size-9')}>
          <CloseIcon size="size-4" />
        </button>
      </div>

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 p-5">
          {/* The date is always on show, so an event never lands on a day the user didn't check; the pickers open on
              Change, or straight away when nothing chose the day */}
          {isPickingDate ? (
            <fieldset className="flex flex-col gap-1.5">
              <legend className="mb-1.5 text-caption text-text-muted">Date</legend>
              <div className="grid grid-cols-3 gap-2">
                <DropdownControl
                  control={control}
                  options={daysOptions}
                  name="eventDay"
                  triggerClassName={FIELD_TRIGGER_CLASS}
                />
                <DropdownControl
                  control={control}
                  options={monthsOptions}
                  name="eventMonth"
                  triggerClassName={FIELD_TRIGGER_CLASS}
                />
                <DropdownControl
                  control={control}
                  options={yearsOptions}
                  name="eventYear"
                  triggerClassName={FIELD_TRIGGER_CLASS}
                />
              </div>
            </fieldset>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col">
                <span className="text-caption text-text-muted">Date</span>
                <span className="truncate text-h6">{pickedDate.format('dddd D MMMM YYYY')}</span>
              </div>
              <button type="button" onClick={() => setIsPickingDate(true)} className={HAIRLINE_CONTROL_CLASS}>
                Change
              </button>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor={titleId} className="text-caption text-text-muted">
              Title
            </label>
            <InputControl id={titleId} autoFocus control={control} name="eventTitle" placeholder="What's happening?" />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={descriptionId} className="text-caption text-text-muted">
              Description <span className="text-text-faint">(optional)</span>
            </label>
            <TextareaControl
              id={descriptionId}
              control={control}
              name="eventDescription"
              placeholder="Where, who, anything to remember"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-caption text-text-muted">Calendar</span>
            <CalendarField control={control} options={calendarOptions} customOption={customEventCalendarOption} />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-4 max-sm:flex-col-reverse max-sm:items-stretch">
            {/* far from Save: the left end on desktop, the bottom of the stack on mobile */}
            {isEdit && event && (
              <button type="button" onClick={handleDeleteEvent} className={DELETE_ACTION_CLASS}>
                <DeleteIcon size="size-4" aria-hidden className="size-4" />
                Delete event
              </button>
            )}
            <button type="button" onClick={handleModalClose} className={HAIRLINE_CONTROL_CLASS + ' justify-center'}>
              Cancel
            </button>
            {/* An edit without changes has nothing to save; a new event can always be submitted, and validation names
                what is missing */}
            <button type="submit" disabled={isEdit && !isDirty} className={PRIMARY_ACTION_CLASS}>
              {isEdit ? 'Save changes' : 'Create event'}
            </button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default EventForm;
