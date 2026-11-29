import {DETAIL_ORDER} from './constants';
import {TDetailKey} from './types';

// Which block folds first when the drawer runs out of room: the AI answer is the most optional, the Day note (the
// user's own words) the least
export const FOLD_PRIORITY: TDetailKey[] = ['aboutThisDay', 'comingUp', 'weather', 'note'];

// Blocks whose body can open in full in a popover. Weather is never long, and its location search must not run twice.
export const SHOW_ALL_BLOCKS: TDetailKey[] = ['comingUp', 'aboutThisDay', 'note'];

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
  // a block that cannot fold (an empty Day note, a single "Add a note" line) has nothing to fold or cut
  canFold: Record<TDetailKey, boolean>;
  available: number;
  // folded by hand
  manualFolded: TDetailKey[];
  // the block last touched, never folded for the user while anything else can give way
  active: TDetailKey | null;
};

export type TFoldPlan = {
  folded: TDetailKey[];
  // the one block whose body is cut short (with Show all), and to how many px
  cut: {key: TDetailKey; limit: number} | null;
};

export const EMPTY_PLAN: TFoldPlan = {folded: [], cut: null};

// What to fold so the drawer fits without scrolling. Hand-folded blocks stay folded, and once the user has folded any
// block by hand nothing else folds for them: they chose what to hide, so the overflow goes straight to a cut. Otherwise
// blocks fold in FOLD_PRIORITY order, skipping the active one, until everything fits, but the last open block with
// content never folds (a drawer of bare headers says nothing). Blocks that no longer need folding reopen. If it still
// does not fit, the open block that matters most (the active one, else the tallest that can show all) is cut short.
// When even the shortest cut is not enough, the remaining blocks other than the cut one fold too, the active one
// included (again, only when nothing is folded by hand; then the drawer scrolls instead). Works from natural heights,
// so the answer does not change because of its own effect.
export const planFolds = ({sizes, canFold, available, manualFolded, active}: TFoldPlanInput): TFoldPlan => {
  const present = DETAIL_ORDER.filter(key => sizes[key]);

  if (present.length === 0) return EMPTY_PLAN;

  const size = (key: TDetailKey) => sizes[key] as TBlockSize;
  const folded = new Set(present.filter(key => canFold[key] && manualFolded.includes(key)));
  const isOpenWithContent = (key: TDetailKey) => canFold[key] && !folded.has(key);

  let total =
    present.reduce((sum, key) => sum + size(key).chrome + (folded.has(key) ? 0 : size(key).body), 0) +
    DRAWER_GAP * (present.length - 1);

  // Folds blocks in priority order, except `kept`, until the drawer fits; returns those it folded
  const foldUntilFits = (kept: TDetailKey | null) => {
    const newlyFolded: TDetailKey[] = [];

    for (const key of FOLD_PRIORITY) {
      if (total <= available) break;
      if (!present.includes(key) || !isOpenWithContent(key) || key === kept) continue;
      if (present.filter(isOpenWithContent).length === 1) break;

      folded.add(key);
      newlyFolded.push(key);
      total -= size(key).body;
    }

    return newlyFolded;
  };

  const isHandFolded = folded.size > 0;
  const autoFolded = isHandFolded ? [] : foldUntilFits(active);

  // a big block folding late can free room for small ones folded before it: reopen those that fit, the most
  // important first
  for (const key of [...autoFolded].reverse()) {
    if (total + size(key).body <= available) {
      folded.delete(key);
      total += size(key).body;
    }
  }

  if (total <= available) return {folded: DETAIL_ORDER.filter(key => folded.has(key)), cut: null};

  const pickCutTarget = () => {
    const open = present.filter(key => isOpenWithContent(key) && SHOW_ALL_BLOCKS.includes(key));

    if (active && open.includes(active)) return active;

    return open.reduce<TDetailKey | null>(
      (tallest, key) => (!tallest || size(key).body > size(tallest).body ? key : tallest),
      null,
    );
  };
  // the body height that makes the drawer fit, with the Show all row under it
  const fittingCut = (key: TDetailKey) => size(key).body - (total - available) - SHOW_ALL_ROW;

  let target = pickCutTarget();

  if (!isHandFolded && (!target || fittingCut(target) < MIN_CUT)) {
    foldUntilFits(target);
    target = total > available ? (target ?? pickCutTarget()) : null;
  }

  const cut = target ? {key: target, limit: Math.max(MIN_CUT, fittingCut(target))} : null;

  return {folded: DETAIL_ORDER.filter(key => folded.has(key)), cut};
};
