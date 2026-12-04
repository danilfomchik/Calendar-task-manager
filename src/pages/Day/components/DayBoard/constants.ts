import {TDetailKey} from './types';

// The day's details, top to bottom in the Details drawer and the Details sheet (the drawer puts the Holiday line before
// the Day note; the sheet, at the top of its stack)
export const DETAIL_ORDER: TDetailKey[] = ['weather', 'comingUp', 'note'];

export const NOTHING_COMING_UP_TEXT = 'Nothing in the next 30 days.';

// The Details drawer's blocks, which its toggle controls
export const DETAILS_DRAWER_CONTENT_ID = 'day-details-drawer-content';
