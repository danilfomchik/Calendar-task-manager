// the form's dropdown triggers read like the text fields: value on the left, chevron on the right, sunken fill
export const FIELD_TRIGGER_CLASS = 'bg-surface-sunken px-3 py-2.5 text-para-m md:text-para-s [&>div]:justify-between';

// Delete event (edit only): a rose hairline action, the danger role, pushed to the far end from Save. Rose at rest, not
// only on hover, so it reads as destructive before it is pressed.
export const DELETE_ACTION_CLASS =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 border border-danger/40 px-3 text-para-s text-danger transition-colors hover:border-danger hover:bg-danger/10 focus-visible:border-danger sm:mr-auto md:h-9';

// The calendar field's last option, "+ New calendar": an action, never a value the form keeps. Distinct from every
// calendar id (lowercase hex) and from NO_CALENDAR.
export const NEW_CALENDAR_OPTION = '__new-calendar__';
