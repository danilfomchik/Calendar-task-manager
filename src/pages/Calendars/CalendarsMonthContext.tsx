import moment from 'moment';
import {ReactNode, createContext, useCallback, useContext, useMemo, useState} from 'react';
import {useSelector} from 'react-redux';

import {selectFullDate} from '@/redux/date/selectors';
import {getTodayKey, getYearMonthKey} from '@/services/dateUtils';

type TMonthValue = {
  // the month the page shows, 'YYYY-MM'
  monthKey: string;
  // "December 2026" and "Dec"
  label: string;
  shortLabel: string;
  isCurrent: boolean;
  shift: (months: number) => void;
  goToToday: () => void;
};

const MonthContext = createContext<TMonthValue | null>(null);

// The month the Calendars page reads its counts, strips and grids for. It starts on the month Home was showing (the
// date slice is read once, never written: the page keeps its own month) and is changed with ‹ Today › in the header
// (MonthControl) or a swipe on the grid.
export const CalendarsMonthProvider = ({children}: {children: ReactNode}) => {
  const homeMonth = useSelector(selectFullDate);
  const [monthKey, setMonthKey] = useState(() => getYearMonthKey(homeMonth));
  const todayKey = getYearMonthKey(getTodayKey());

  const shift = useCallback(
    (months: number) => setMonthKey(prev => moment(`${prev}-01`).add(months, 'month').format('YYYY-MM')),
    [],
  );
  const goToToday = useCallback(() => setMonthKey(getYearMonthKey(getTodayKey())), []);

  const value = useMemo(() => {
    const month = moment(`${monthKey}-01`);

    return {
      monthKey,
      label: month.format('MMMM YYYY'),
      shortLabel: month.format('MMM'),
      isCurrent: monthKey === todayKey,
      shift,
      goToToday,
    };
  }, [monthKey, todayKey, shift, goToToday]);

  return <MonthContext.Provider value={value}>{children}</MonthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCalendarsMonth = () => {
  const value = useContext(MonthContext);

  if (!value) throw new Error('useCalendarsMonth needs a CalendarsMonthProvider');

  return value;
};
