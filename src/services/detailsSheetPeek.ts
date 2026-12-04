import {IS_AI_INSIGHTS_ENABLED} from '@/redux/dateHolidaysGenerator/enabled';

// What the Day page's collapsed Details sheet shows on phones (px). Shared by the sheet and the Day page skeleton in the
// layout, which must stand where the live header does; kept outside the Day page so the skeleton (outside the lazy Day
// chunk) does not reach into page internals. Keep each part in step with its class in DetailsSheet/index.tsx (the
// Quick add bar's hairline separates the peek from the bar).
export const SHEET_PEEK_PARTS = {
  // the grab handle, `h-5` (its 44px hit area, `before:h-11`, overlaps the strip)
  handle: 20,
  // the strip of the lead block and the chips, `h-14`
  strip: 56,
  // the Holiday line's band under the strip: its 32px row (space reserved, as in Home's Bottom sheet, so the header
  // is the same height on every day) and the line's `mb-2`. Only with AI insights on, as the line renders nothing
  // when they are off
  holidayLine: IS_AI_INSIGHTS_ENABLED ? 32 + 8 : 0,
};

export const SHEET_PEEK = Object.values(SHEET_PEEK_PARTS).reduce((sum, part) => sum + part, 0);
