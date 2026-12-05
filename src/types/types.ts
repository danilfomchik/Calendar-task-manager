export type Nullable<T> = T | null;
export type NonNullable<T> = T extends null | undefined ? never : T;

export type TScreenSizes = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export enum MonthParts {
  START = 'start',
  END = 'end',
}

export enum StorageKeys {
  eventsById = 'eventsById',
  eventsByDate = 'eventsByDate',
  dayNotes = 'dayNotes',
  conditionsLocation = 'conditionsLocation',
  calendars = 'calendars',
  dayDrawerOpen = 'dayDrawerOpen',
  dayDrawerFolded = 'dayDrawerFolded',
}

export enum RouterPaths {
  home = '/',
  day = '/day/:date',
  calendars = '/calendars',
  notFound = '*',
}
