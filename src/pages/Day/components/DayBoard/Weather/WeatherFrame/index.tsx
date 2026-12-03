import DrawerBlock from '@/pages/Day/components/DayBoard/DrawerBlock';

import {TWeatherFrameProps} from './types';

// The frame every Weather state shares: the drawer block, its header naming the place beside a control, then the state
const WeatherFrame = ({children, action, place, isBusy = false}: TWeatherFrameProps) => (
  <DrawerBlock title="Weather" label="Weather" meta={place} action={action} isBusy={isBusy}>
    {children}
  </DrawerBlock>
);

export default WeatherFrame;
