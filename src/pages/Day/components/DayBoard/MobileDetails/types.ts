import {TDateKey} from '@/services/dateUtils';

export type TDetailKey = 'weather' | 'coming' | 'about' | 'note';

export type TMobileDetailsProps = {date: TDateKey};

// 'loading' shows a skeleton bar, 'unavailable' a faint dash (nothing to show after load), 'empty' is a ready block
// with nothing in it (no note, nothing coming up) and 'filled' one with content
export type TDetailStatus = 'loading' | 'unavailable' | 'empty' | 'filled';

// One block of the details, as the phone sheet sees it: a status, its ticker text (a short form for a quarter of a
// 390px row, a fuller one for a full-width row / the accessible name), and whether the day has it at all (Weather is
// absent outside Open-Meteo's range, About this day when AI is off). Its names and quirks are in DETAIL_META.
export type TDetailItem = {
  key: TDetailKey;
  status: TDetailStatus;
  summary: {short: string; long: string};
  isShown: boolean;
};
