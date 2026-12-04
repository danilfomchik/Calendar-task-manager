// Default space (px) left above the open sheet
export const SHEET_DEFAULT_TOP_GAP = 72;

// A downward wheel or trackpad scroll over a collapsed preview beyond this many px opens the sheet, and an upward one
// beyond it collapses an open sheet from the top of its list (smaller deltas are noise)
export const SHEET_WHEEL_DELTA = 2;
// Wheel events closer together than this belong to one gesture (a trackpad's inertia tail included)
export const SHEET_WHEEL_GESTURE_GAP_MS = 120;
// After a sheet opens or closes its wheel is deaf for this long, so a trackpad's inertia tail cannot throw it back
export const SHEET_WHEEL_LOCKOUT_MS = 350;
