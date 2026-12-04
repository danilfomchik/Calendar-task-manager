import {TDetailKey} from './types';

// The day's details, top to bottom in the Details drawer and the Details sheet
export const DETAIL_ORDER: TDetailKey[] = ['weather', 'comingUp', 'note'];

// The Holiday line is no detail (no reading, chip or fold): in the Details drawer it sits just above this one, where
// the AI insights block was; in the Details sheet it is in the header, under the strip
export const HOLIDAY_LINE_BEFORE: TDetailKey = 'note';

// Everything about a detail that is not its component (DETAIL_BLOCKS), keyed once so neither the drawer nor the sheet
// branches on the key:
// - `label`: the block's name; `leadLabel`: the caption over it when it leads the sheet's strip (Coming up leads with
//   what is "Next")
// - `canFold`: whether the drawer folds it (the Day note never folds: it is Home's row, with no header to fold to, and
//   two lines at rest with Show more)
// - `isSlimWhenEmpty`: the stacked sheet shows one slim row instead of the block when it is empty
export const DETAIL_META: Record<
  TDetailKey,
  {label: string; leadLabel: string; canFold: boolean; isSlimWhenEmpty: boolean}
> = {
  weather: {label: 'Weather', leadLabel: 'Weather', canFold: true, isSlimWhenEmpty: false},
  comingUp: {label: 'Coming up', leadLabel: 'Next', canFold: true, isSlimWhenEmpty: true},
  note: {label: 'Note', leadLabel: 'Note', canFold: false, isSlimWhenEmpty: false},
};

export const NOTHING_COMING_UP_TEXT = 'Nothing in the next 30 days.';

// The Details drawer's blocks, which its toggle controls
export const DETAILS_DRAWER_CONTENT_ID = 'day-details-drawer-content';
