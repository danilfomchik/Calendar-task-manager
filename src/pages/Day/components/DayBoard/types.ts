import {TWeatherSkyKind} from '@/services/conditions/weatherCode';
import {TDateKey} from '@/services/dateUtils';

export type TDayBoardProps = {
  date: TDateKey;
  // below md: Quick add and the Details sheet are then the Day page's foot, outside the board
  isPhone: boolean;
};

// The day's details, as the Details drawer (lg+) and the Details sheet (phones) both name them
export type TDetailKey = 'weather' | 'comingUp' | 'aboutThisDay' | 'note';

// 'loading' shows a skeleton bar, 'unavailable' a faint dash (nothing to show after load), 'empty' is a ready block
// with nothing in it (no note, nothing coming up) and 'filled' one with content
export type TDetailStatus = 'loading' | 'unavailable' | 'empty' | 'filled';

// One block of the details as a one-line reading: a status, its ticker text (a short form for a quarter of a 390px
// row, a fuller one for a full-width row, the accessible name and a folded drawer block), and whether the day has it at
// all (Weather is absent outside Open-Meteo's range, About this day when AI is off). Its sheet names and quirks are in
// MobileDetails' DETAIL_META.
export type TDetailItem = {
  key: TDetailKey;
  status: TDetailStatus;
  summary: {short: string; long: string};
  // Weather's folded drawer reading, drawn as the sky glyph beside the figures; `summary.long` is its spoken form
  glyph?: {sky: TWeatherSkyKind; figures: string};
  isShown: boolean;
  // nothing worth its room (AI insight a Retry cannot fix now): the drawer folds it to its band until opened by hand
  isQuiet?: boolean;
};
