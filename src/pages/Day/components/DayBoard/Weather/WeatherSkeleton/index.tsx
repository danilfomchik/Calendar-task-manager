import SkeletonLine from '@/components/ui/SkeletonLine';

import WeatherFrame from '../WeatherFrame';

// The gate while the conditions load: the glyph and the temperature as blocks, at the loaded height
const WeatherSkeleton = () => (
  <WeatherFrame isBusy>
    <span className="sr-only">Loading conditions</span>
    <div aria-hidden className="flex min-h-10 items-center gap-4">
      <SkeletonLine className="size-10" />
      <SkeletonLine className="h-7 w-24" />
    </div>
  </WeatherFrame>
);

export default WeatherSkeleton;
