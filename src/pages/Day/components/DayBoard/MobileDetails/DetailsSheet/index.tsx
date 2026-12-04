import {useEffect, useRef, useState} from 'react';

import HolidayLine from '@/components/common/HolidayLine';
import Sheet from '@/components/common/Sheet';
import SheetHandle from '@/components/common/Sheet/SheetHandle';
import {useSheetScrollGestures} from '@/components/common/Sheet/useSheetScrollGestures';
import {useDayScroller} from '@/pages/Day/DayScrollerContext';
import FoldedReading from '@/pages/Day/components/DayBoard/DetailsDrawer/FoldedReading';
import {TDetailKey} from '@/pages/Day/components/DayBoard/types';
import {SHEET_PEEK} from '@/services/detailsSheetPeek';
import {inertProps} from '@/services/dom';
import {cx} from '@/services/utils';

import {SHEET_LAYER_CLASS, SHEET_TOP_GAP} from '../constants';
import {useGrownPeek} from '../useGrownPeek';
import AfterThat from './AfterThat';
import AfterThatReading from './AfterThatReading';
import DetailChips from './DetailChips';
import FoldSlot from './FoldSlot';
import LeadButton from './LeadButton';
import PreviewCue from './PreviewCue';
import SheetBlock from './SheetBlock';
import {pickLead} from './pickLead';
import {TDetailsSheetProps} from './types';
import {useStripFocus} from './useStripFocus';

// space kept above a block the sheet scrolls to, the scroller's `p-3`
const JUMP_MARGIN = 12;

const blockId = (key: TDetailKey) => `day-detail-${key}`;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The phone form of the day's details: a Bottom sheet like Home's, peeking above Quick add as a strip. The block most
// useful for the day (pickLead) leads it with a large reading; the other blocks are chips beside it. The lead or a chip
// opens the sheet at its block. Open, the blocks stack with the lead first and unfolded and the rest folded to their
// headers, and every header folds and unfolds its block as in the lg drawer. On a short day the collapsed sheet grows to
// meet the events board, previewing the top of the stack over an "All details" cue; any way of reaching into the
// preview (a tap, a drag up, a scroll down) opens the sheet. The collapsed header is the same on every day, busy, short
// or free, collapsed and open alike: the lead and the chips, which never swap for another form, so the header holds
// still as the sheet moves. Open, they jump to their block in the stack. The Holiday line sits in the sheet's
// header under the strip, as in Home's Bottom sheet header, with its row reserved so the header is the same height on
// every day: it is no block, so it has no chip or fold.
const DetailsSheet = ({date, items}: TDetailsSheetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const {scrollerRef, onCollapsedWheel, getListGestureProps} = useSheetScrollGestures({isOpen, setOpen: setIsOpen});
  const pageScrollerRef = useDayScroller();
  const stripRef = useRef<HTMLDivElement>(null);
  const peek = useGrownPeek();
  const isGrown = peek > SHEET_PEEK;

  const leadKey = pickLead(items);
  const lead = items.find(item => item.key === leadKey) ?? items[0];
  const others = items.filter(item => item.key !== lead.key);
  // with Coming up leading as "Next" (something is coming), the header already shows the next day, so its block is
  // After that, the days after it. An empty Coming up can lead too (nothing else to show); it stays its slim row.
  const isLeadNext = lead.key === 'comingUp' && lead.status === 'filled';

  // a block's fold where the user has changed it while the sheet is open; otherwise the lead is unfolded, the rest folded
  const [unfoldedByUser, setUnfoldedByUser] = useState<Partial<Record<TDetailKey, boolean>>>({});
  const isUnfolded = (key: TDetailKey) => unfoldedByUser[key] ?? key === lead.key;
  const setUnfolded = (key: TDetailKey, isUnfoldedNow: boolean) =>
    setUnfoldedByUser(prev => ({...prev, [key]: isUnfoldedNow}));

  // the block to bring into view once the sheet is open
  const [pendingKey, setPendingKey] = useState<TDetailKey | null>(null);
  const {handleStripFocus, markOpener} = useStripFocus({
    isOpen,
    leadKey: lead.key,
    stripRef,
    blocksRef: scrollerRef,
  });

  const openAt = (key: TDetailKey, opener: HTMLElement) => {
    // preventScroll as the sheet is still sliding in
    markOpener(key, opener);
    setUnfolded(key, true);
    setPendingKey(key);
    setIsOpen(true);
  };

  // the jump runs once the sheet is open and the scroller has a height, not after a guessed delay
  useEffect(() => {
    if (!pendingKey || !isOpen) return;
    let frame = 0;
    const run = () => {
      const scroller = scrollerRef.current;
      const target = scroller?.querySelector<HTMLElement>(`[data-detail="${pendingKey}"]`);
      if (!scroller || !target) return;
      if (scroller.clientHeight === 0) {
        frame = requestAnimationFrame(run);
        return;
      }
      // the scroller is `relative`, so a block's offsetTop is its place in the stack
      scroller.scrollTo({top: target.offsetTop - JUMP_MARGIN, behavior: prefersReducedMotion() ? 'auto' : 'smooth'});
      setPendingKey(null);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [pendingKey, isOpen, scrollerRef]);

  // closed, the folds go back to the lead alone and the stack back to its top, so a grown peek previews the lead again
  useEffect(() => {
    if (isOpen) return;
    setUnfoldedByUser({});
    scrollerRef.current?.scrollTo({top: 0});
  }, [isOpen, scrollerRef]);

  // the open sheet is modal, so the page under it holds still: a swipe on Quick add or the backdrop no longer scrolls
  // the board away behind the sheet. `overflow: hidden` keeps the scroll position and Quick add's sticky place
  useEffect(() => {
    const pageScroller = pageScrollerRef.current;
    if (!isOpen || !pageScroller) return;
    pageScroller.style.overflow = 'hidden';
    return () => {
      pageScroller.style.overflow = '';
    };
  }, [isOpen, pageScrollerRef]);

  return (
    <>
      {/* the collapsed strip's band, below the page scroller, so the board never scrolls under it */}
      <div aria-hidden style={{height: SHEET_PEEK}} className="shrink-0" />
      <Sheet
        label="Day details"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        peek={peek}
        isPeekAnimated
        modal
        // Quick add below the sheet stays usable while it is open, so focus isn't contained and it is no dialog
        isDialog={false}
        topGap={SHEET_TOP_GAP}
        layerClassName={SHEET_LAYER_CLASS}
        // the raised surface, as Home's Bottom sheet, so the two sheets read as one family
        className="bg-surface-raised shadow-sheet">
        {({isOpen: isSheetOpen, progress, toggle, startDrag, guardClick}) => {
          const listGestureProps = getListGestureProps({startDrag, guardClick});
          const open = (key: TDetailKey, opener: HTMLElement) => guardClick(() => openAt(key, opener))();

          return (
            <>
              {/* The handle and strip are the sheet's header, a step up from the sheet body
                  (surface-raised) and ruled off by a strong hairline, so it is clear where the sheet starts */}
              <SheetHandle
                isOpen={isSheetOpen}
                onToggle={toggle}
                startDrag={startDrag}
                guardClick={guardClick}
                expandLabel="Expand day details"
                collapseLabel="Collapse day details"
                className="h-5 bg-surface-overlay before:-top-3"
              />

              {/* The header band under the handle: the strip, then the Holiday line (as under Home's Bottom sheet
                  header), on the overlay surface and ruled off by a strong hairline */}
              <div
                className={cx(
                  // the bottom hairline is an overlay, not a border, so the band keeps its budgeted height collapsed
                  'relative z-1 flex shrink-0 flex-col bg-surface-overlay transition-shadow duration-200 motion-reduce:transition-none',
                  'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line-strong',
                  isSheetOpen && 'shadow-band',
                )}>
                <div
                  ref={stripRef}
                  onPointerDown={startDrag}
                  onFocus={e => handleStripFocus(e.target as HTMLElement, isSheetOpen)}
                  className="flex h-14 shrink-0 touch-none items-stretch">
                  <LeadButton item={lead} controlsId={blockId(lead.key)} onOpen={opener => open(lead.key, opener)} />
                  <DetailChips items={others} blockId={blockId} onOpen={open} />
                </div>

                {/* What kind of day it is, in view collapsed and open alike. Its row is reserved, so the header (and the
                    peek, SHEET_PEEK) is the same height on every day; it renders nothing with AI insights off, which
                    the peek budgets for too. Not a drag area, so tapping the chip or Retry never moves the sheet; it
                    has no chip, being in view already */}
                <HolidayLine date={date} reserveSpace className="mx-4 mb-2 shrink-0" />
              </div>

              {/* Collapsed, the blocks sit below the screen: inert, so Tab and screen readers skip them while the handle
                  and strip above stay live. The lead or a chip opens the sheet first, so the blocks are live again
                  before its jump. */}
              <div
                {...inertProps(!isSheetOpen)}
                {...listGestureProps}
                className={cx(
                  'relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3 pb-6',
                  listGestureProps.className,
                )}>
                {[lead, ...others].map((item, index) => {
                  const isAfterThat = isLeadNext && index === 0;

                  return (
                    // the lead stands a little apart from the rest
                    <div
                      key={item.key}
                      id={blockId(item.key)}
                      data-detail={item.key}
                      className={cx(index === 1 && 'mt-2')}>
                      <FoldSlot
                        isFolded={!isUnfolded(item.key)}
                        onToggle={() => setUnfolded(item.key, !isUnfolded(item.key))}
                        reading={isAfterThat ? <AfterThatReading date={date} /> : <FoldedReading item={item} />}>
                        {isAfterThat ? <AfterThat date={date} /> : <SheetBlock date={date} item={item} />}
                      </FoldSlot>
                    </div>
                  );
                })}
              </div>

              {/* The grown peek is a preview, not a half-open scroller: it fades out at the foot over a cue, and a
                  pointer-only overlay opens the sheet on a tap or a wheel / trackpad scroll down, and drags it on a drag
                  (the handle and strip are the keyboard and screen-reader way in). Both cover only the visible part,
                  as the collapsed sheet's lower part sits below the layer's clip; the cue stays mounted while open so
                  it can fade both ways. */}
              {isGrown && <PreviewCue progress={progress} top={SHEET_PEEK} height={peek - SHEET_PEEK} />}
              {!isSheetOpen && isGrown && (
                <div
                  aria-hidden
                  onPointerDown={e => {
                    // a mouse drag from here would otherwise select the page's text as it goes
                    e.preventDefault();
                    startDrag(e);
                  }}
                  onClick={guardClick(() => setIsOpen(true))}
                  onWheel={onCollapsedWheel}
                  style={{top: SHEET_PEEK, height: peek - SHEET_PEEK}}
                  className="absolute inset-x-0 z-1 cursor-pointer touch-none"
                />
              )}
            </>
          );
        }}
      </Sheet>
    </>
  );
};

export default DetailsSheet;
