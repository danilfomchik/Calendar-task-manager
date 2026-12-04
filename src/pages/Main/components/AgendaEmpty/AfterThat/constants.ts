import {TUpcomingLimits, UPCOMING_MAX_DAYS} from '@/services/upcomingDays';

// The same days as the Day page's Upcoming and After that (at most 3), so a free day lists the same days ahead on both
// pages; each day shows two events and "+N more"
export const AFTER_THAT_LIMITS: TUpcomingLimits = {
  scanDays: 30,
  maxDays: UPCOMING_MAX_DAYS,
  maxEventsPerDay: 2,
  maxEvents: 8,
};
