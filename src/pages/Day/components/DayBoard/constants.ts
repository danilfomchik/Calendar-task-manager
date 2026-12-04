import {TDetailKey} from './types';

// The day's details, top to bottom in the Details drawer and the Details sheet (where each puts the Holiday line:
// DRAWER_META, and the top of the open sheet's stack)
export const DETAIL_ORDER: TDetailKey[] = ['weather', 'comingUp', 'note'];

// How each detail sits in the Details drawer, keyed once so the drawer does not branch on the key: `canFold` (the Day
// note never folds: it is Home's row, with no header to fold to, and two lines at rest with Show more) and
// `hasHolidayLineAbove` (the Holiday line, no block of its own, sits just above the Day note, where the AI insights
// block was)
export const DRAWER_META: Record<TDetailKey, {canFold: boolean; hasHolidayLineAbove: boolean}> = {
  weather: {canFold: true, hasHolidayLineAbove: false},
  comingUp: {canFold: true, hasHolidayLineAbove: false},
  note: {canFold: false, hasHolidayLineAbove: true},
};

export const NOTHING_COMING_UP_TEXT = 'Nothing in the next 30 days.';

// The Details drawer's blocks, which its toggle controls
export const DETAILS_DRAWER_CONTENT_ID = 'day-details-drawer-content';
