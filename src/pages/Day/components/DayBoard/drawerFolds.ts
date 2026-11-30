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
  // blocks with nothing worth their room (AI insight a Retry cannot fix now): folded from the start, like a hand fold
  // that is not remembered, until the user opens or uses one (which keeps it)
  quietKeys: TDetailKey[];
  // the blocks the user opened by hand or used on this day, the most recent last: never folded for them
  kept: TDetailKey[];
};

export type TFoldPlan = {
  folded: TDetailKey[];
  // the one block whose body is cut short (with Show all), and to how many px
  cut: {key: TDetailKey; limit: number} | null;
};

export const EMPTY_PLAN: TFoldPlan = {folded: [], cut: null};

// What to fold so the drawer fits without scrolling. Hand-folded and quiet blocks stay folded, and once the user has folded any
// block by hand nothing else folds for them: they chose what to hide, so the overflow goes straight to a cut. Otherwise
// blocks fold in FOLD_PRIORITY order, skipping the kept ones (opened or used by the user), until everything fits, but the
// last open block with content never folds (a drawer of bare headers says nothing). Blocks that no longer need folding
// reopen. If it still does not fit, one open block is cut short with Show all: the most recently kept one whose cut
// makes it fit, else the tallest whose cut does. When no cut is enough, the other blocks that are not kept fold too,
// and as a last resort the kept ones opened longest ago (never the latest, never the cut). Only with hand folds, or
// when the latest kept block and the cut alone outgrow the room, does the drawer scroll. Works from natural heights, so the answer does not
// change because of its own effect.
export const planFolds = ({sizes, canFold, available, manualFolded, quietKeys, kept}: TFoldPlanInput): TFoldPlan => {
  const present = DETAIL_ORDER.filter(key => sizes[key]);

  if (present.length === 0) return EMPTY_PLAN;

  const size = (key: TDetailKey) => sizes[key] as TBlockSize;
  const folded = new Set(present.filter(key => canFold[key] && manualFolded.includes(key)));
  // read before quiet blocks join: they are not the user's choice, so the rest of the drawer still folds for them
  const isHandFolded = folded.size > 0;
  present.filter(key => canFold[key] && quietKeys.includes(key) && !kept.includes(key)).forEach(key => folded.add(key));
  const isOpenWithContent = (key: TDetailKey) => canFold[key] && !folded.has(key);

  let total =
    present.reduce((sum, key) => sum + size(key).chrome + (folded.has(key) ? 0 : size(key).body), 0) +
    DRAWER_GAP * (present.length - 1);

  // Folds blocks in priority order, except the kept ones and `spared`, until the drawer fits; returns those it folded
  const foldUntilFits = (spared: TDetailKey | null) => {
    const newlyFolded: TDetailKey[] = [];

    for (const key of FOLD_PRIORITY) {
      if (total <= available) break;
      if (!present.includes(key) || !isOpenWithContent(key) || kept.includes(key) || key === spared) continue;
      if (present.filter(isOpenWithContent).length === 1) break;

      folded.add(key);
      newlyFolded.push(key);
      total -= size(key).body;
    }

    return newlyFolded;
  };

  const autoFolded = isHandFolded ? [] : foldUntilFits(null);

  // a big block folding late can free room for small ones folded before it: reopen those that fit, the most
  // important first
  for (const key of [...autoFolded].reverse()) {
    if (total + size(key).body <= available) {
      folded.delete(key);
      total += size(key).body;
    }
  }

  if (total <= available) return {folded: DETAIL_ORDER.filter(key => folded.has(key)), cut: null};

  // the body height that makes the drawer fit, with the Show all row under it
  const fittingCut = (key: TDetailKey) => size(key).body - (total - available) - SHOW_ALL_ROW;

  // The most recently kept block whose cut makes the drawer fit, else the tallest whose cut does (a short block cut
  // to its minimum may free too little, e.g. an AI answer that arrived after its block was opened beside a long
  // Coming up), else the tallest
  const pickCutTarget = () => {
    const open = present.filter(key => isOpenWithContent(key) && SHOW_ALL_BLOCKS.includes(key));
    const byHeight = [...open].sort((a, b) => size(b).body - size(a).body);
    const fits = (key: TDetailKey) => fittingCut(key) >= MIN_CUT;

    return (
      [...kept].reverse().find(key => open.includes(key) && fits(key)) ?? byHeight.find(fits) ?? byHeight[0] ?? null
    );
  };

  let target: TDetailKey | null = pickCutTarget();

  if (!isHandFolded && (!target || fittingCut(target) < MIN_CUT)) {
    foldUntilFits(target);
    target = total > available ? pickCutTarget() : null;
  }

  // Last resort, when the user opened (kept) more than the room can hold even with a cut: the blocks they opened
  // longest ago fold, never the latest one or the cut, so the drawer still does not scroll
  if (!isHandFolded && target && fittingCut(target) < MIN_CUT) {
    const latest = [...kept].reverse().find(isOpenWithContent);

    for (const key of kept) {
      if (fittingCut(target) >= MIN_CUT) break;
      if (key === latest || key === target || !isOpenWithContent(key)) continue;

      folded.add(key);
      total -= size(key).body;
    }

    if (total <= available) target = null;
  }

  const cut = target ? {key: target, limit: Math.max(MIN_CUT, fittingCut(target))} : null;

  return {folded: DETAIL_ORDER.filter(key => folded.has(key)), cut};
};
