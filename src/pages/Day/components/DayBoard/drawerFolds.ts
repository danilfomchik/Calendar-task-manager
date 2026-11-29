import {TDetailKey} from './MobileDetails/types';

// The Details drawer's blocks, top to bottom
export const DRAWER_ORDER: TDetailKey[] = ['weather', 'coming', 'about', 'note'];

// Which block folds first when the drawer runs out of room: the AI answer is the most optional, the Day note (the
// user's own words) the least
export const FOLD_PRIORITY: TDetailKey[] = ['about', 'coming', 'weather', 'note'];

// Blocks whose body can open in full in a popover. Weather is never long, and its location search must not run twice.
export const SHOW_ALL_BLOCKS: TDetailKey[] = ['coming', 'about', 'note'];

// The space between blocks (`gap-4`) and the Show all row under a cut body (`h-10`), px
export const DRAWER_GAP = 16;
export const SHOW_ALL_ROW = 40;

// A cut body never goes below this, so it always shows a few lines before Show all
const MIN_CUT = 72;

export type TBlockSize = {
  // everything that stays when the block is folded: its header band and frame
  chrome: number;
  // the body's natural height, whether or not it is folded or cut
  body: number;
};

export type TFoldPlanInput = {
  sizes: Partial<Record<TDetailKey, TBlockSize>>;
  canFold: Record<TDetailKey, boolean>;
  available: number;
  // folded by hand
  manualFolded: TDetailKey[];
  // the block last touched, never folded for the user
  active: TDetailKey | null;
};

export type TFoldPlan = {
  folded: TDetailKey[];
  // the one block whose body is cut short (with Show all), and to how many px
  cut: {key: TDetailKey; limit: number} | null;
};

export const EMPTY_PLAN: TFoldPlan = {folded: [], cut: null};

// What to fold so the drawer fits without scrolling. Hand-folded blocks stay folded; then blocks fold in
// FOLD_PRIORITY order, skipping the active one, until everything fits, but never the last open one. If even that is
// not enough, the open block
// that matters most (the active one, else the tallest that can show all) is cut short. Works from natural heights, so
// the answer does not change because of its own effect.
export const planFolds = ({sizes, canFold, available, manualFolded, active}: TFoldPlanInput): TFoldPlan => {
  const present = DRAWER_ORDER.filter(key => sizes[key]);

  if (present.length === 0) return EMPTY_PLAN;

  const size = (key: TDetailKey) => sizes[key] as TBlockSize;
  const folded = new Set(present.filter(key => canFold[key] && manualFolded.includes(key)));

  let total =
    present.reduce((sum, key) => sum + size(key).chrome + (folded.has(key) ? 0 : size(key).body), 0) +
    DRAWER_GAP * (present.length - 1);

  const autoFolded: TDetailKey[] = [];

  for (const key of FOLD_PRIORITY) {
    if (total <= available) break;
    if (!present.includes(key) || !canFold[key] || folded.has(key) || key === active) continue;
    // the last open block is cut, not folded: a drawer of bare headers says nothing
    if (present.filter(other => !folded.has(other)).length === 1) break;

    folded.add(key);
    autoFolded.push(key);
    total -= size(key).body;
  }

  // a big block folding late can free room for small ones folded before it: reopen those that fit, the most
  // important first
  for (const key of [...autoFolded].reverse()) {
    if (total + size(key).body <= available) {
      folded.delete(key);
      total += size(key).body;
    }
  }

  let cut: TFoldPlan['cut'] = null;

  if (total > available) {
    const open = present.filter(key => !folded.has(key) && SHOW_ALL_BLOCKS.includes(key));
    const target =
      active && open.includes(active)
        ? active
        : open.reduce<TDetailKey | null>(
            (tallest, key) => (!tallest || size(key).body > size(tallest).body ? key : tallest),
            null,
          );

    if (target) {
      cut = {key: target, limit: Math.max(MIN_CUT, size(target).body - (total - available) - SHOW_ALL_ROW)};
    }
  }

  return {folded: DRAWER_ORDER.filter(key => folded.has(key)), cut};
};
