import {TDetailItem, TDetailKey} from '@/pages/Day/components/DayBoard/types';

// The block that earns the Details sheet's strip: what comes next when something does, else the weather when there is a
// forecast, else the first block shown. `items` is never empty (the Note is always shown).
export const pickLead = (items: TDetailItem[]): TDetailKey => {
  const comingUp = items.find(item => item.key === 'comingUp');
  if (comingUp?.status === 'filled') return 'comingUp';
  const weather = items.find(item => item.key === 'weather');
  if (weather && weather.status !== 'unavailable') return 'weather';
  return items[0].key;
};
