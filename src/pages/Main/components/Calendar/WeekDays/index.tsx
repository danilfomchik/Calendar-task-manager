import PhoneWeekdays from '@/components/common/PhoneWeekdays';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {getWeekDays} from '@/services/dateUtils';

const WeekDays = () => {
  const weekDays = getWeekDays();
  const isMobileScreen = useMediaQuery({size: 'sm', direction: 'to'});

  if (isMobileScreen) return <PhoneWeekdays />;

  return (
    <div className="grid grid-cols-7 w-full shrink-0 text-caption text-text-faint border-b border-l border-line border-l-transparent">
      {weekDays.map(weekday => (
        // same box model as a day cell (border-r + p-1.5) so labels sit over the numerals
        <span key={weekday} className="border-r border-line py-2 pr-1.5 pl-2.5">
          {weekday.slice(0, 3)}
        </span>
      ))}
    </div>
  );
};

export default WeekDays;
