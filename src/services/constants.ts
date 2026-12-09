import type {TCalendar} from '@/redux/myCalendars/types';

// The app's name (sidebar and browser tab); a placeholder until the product is named (PRODUCT.md)
export const APP_TITLE = 'Calendar';

export const TOTAL_DAYS_IN_MONTH = 42;
export const EVENT_FORM_ID = 'event-form';
// the event form's heading, which names its dialog
export const EVENT_FORM_TITLE_ID = 'event-form-title';

// The calendars made when no calendar list is saved (first run, or data from before calendars were saved). Their ids
// are fixed, so events saved with one of these names are matched to them at load (docs/adr/0002). Calendar colours
// stay clear of the interface channels (green action, blue info/today, rose danger): every one is at least
// MIN_CALENDAR_INTERFACE_DELTA_E (services/colorDistance.ts) from each.
export const DEFAULT_CALENDARS: TCalendar[] = [
  {id: 'default-work', name: 'Work', color: '#8b5cf6'},
  {id: 'default-personal', name: 'Personal', color: '#e046e8'},
  {id: 'default-health', name: 'Health', color: '#facc15'},
  {id: 'default-holidays', name: 'Holidays', color: '#c2410c'},
];

// The fixed colours a calendar can take (no free picker), each named so the palette never relies on colour alone.
// It holds the default calendars' colours first; a new calendar takes the first one no calendar uses yet. Every colour
// stays MIN_CALENDAR_INTERFACE_DELTA_E (services/colorDistance.ts) from the interface channels, and the blue and green
// families are left out altogether so no calendar reads as "today" or as an action.
export const CALENDAR_PALETTE = [
  {name: 'Violet', color: '#8b5cf6'},
  {name: 'Magenta', color: '#e046e8'},
  {name: 'Yellow', color: '#facc15'},
  {name: 'Rust', color: '#c2410c'},
  {name: 'Petrol', color: '#0e7490'},
  {name: 'Raspberry', color: '#be185d'},
  {name: 'Moss', color: '#4d7c0f'},
  {name: 'Peach', color: '#fdba74'},
  {name: 'Plum', color: '#86198f'},
  {name: 'Ochre', color: '#a16207'},
  {name: 'Orchid', color: '#f0abfc'},
  {name: 'Indigo', color: '#6d28d9'},
] as const;

// "No calendar" as a Calendar filter entry and a count-map bucket. It is not a calendar and never stored as one;
// generated calendar ids are lowercase hex (uid), so it can never collide with a real id.
export const NO_CALENDAR = '__no-calendar__';

// What a No-calendar event shows wherever a calendar name would show
export const NO_CALENDAR_NAME = 'No calendar';

// A No-calendar event's marks are drawn solid in the ink colour (GLOSSARY.md, No-calendar event)
export const NO_CALENDAR_COLOR = 'var(--color-text)';

// "No calendar" listed like a calendar (the sidebar filter, a day's counts, pickers); never stored as one
export const NO_CALENDAR_ENTRY = {id: NO_CALENDAR, name: NO_CALENDAR_NAME, color: NO_CALENDAR_COLOR} as const;
