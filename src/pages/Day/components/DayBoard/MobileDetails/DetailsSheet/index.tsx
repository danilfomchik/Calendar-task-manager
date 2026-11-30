import {useEffect, useLayoutEffect, useRef, useState} from 'react';

import Sheet from '@/components/common/Sheet';
import SheetHandle from '@/components/common/Sheet/SheetHandle';
import {useDayScroller} from '@/pages/Day/DayScrollerContext';
import {TDetailKey} from '@/pages/Day/components/DayBoard/types';
import {inertProps} from '@/services/dom';
import {cx} from '@/services/utils';

import {DETAIL_META, SHEET_LAYER_CLASS, SHEET_PEEK, SHEET_TOP_GAP} from '../constants';
import {useGrownPeek} from '../useGrownPeek';
import SheetBlock from './SheetBlock';
import {TDetailsSheetProps} from './types';

// The phone form of the day's details. A Bottom sheet like Home's, peeking above Quick add with a chip per block (its name
// over a one-line summary). A chip opens the sheet and scrolls to its block; expanded, the four blocks stack in the sheet
// and the chips stay as its jump bar. On a short day the collapsed sheet grows to meet the events board, previewing the
// top of its blocks; a tap on the preview opens the sheet at the block tapped, and a drag there drags the sheet.
const DetailsSheet = ({date, items}: TDetailsSheetProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pageScrollerRef = useDayScroller();
  const peek = useGrownPeek();
  const isGrown = peek > SHEET_PEEK;

  const [pendingKey, setPendingKey] = useState<TDetailKey | null>(null);
  const [activeKey, setActiveKey] = useState<TDetailKey | null>(null);
  // while a jump scrolls, the observer must not walk the active chip through the blocks it passes
  const isJumpingRef = useRef(false);
  // the chip that opened the sheet, so closing can hand focus back to it
  const openerRef = useRef<HTMLElement | null>(null);

  const jumpTo = (key: TDetailKey) => {
    isJumpingRef.current = true;
    setActiveKey(key);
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
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const top =
        target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - margin;
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      scroller.scrollTo({top, behavior: isReduced ? 'auto' : 'smooth'});
      setPendingKey(null);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [pendingKey, isOpen]);

  // closed (Esc, backdrop, drag) with focus down in a block, which is now off screen and inert: back to the chip that
  // opened it. A layout effect, so it reads the focus before the browser drops it from the inert blocks.
  useLayoutEffect(() => {
    if (isOpen) return;
    if (scrollerRef.current?.contains(document.activeElement)) openerRef.current?.focus({preventScroll: true});
  }, [isOpen]);

  // collapsed, the blocks scroll back to the top, so a grown peek previews the first block again
  useEffect(() => {
    if (isOpen) return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollerRef.current?.scrollTo({top: 0, behavior: isReduced ? 'auto' : 'smooth'});
  }, [isOpen]);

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

  // the chip of the block at the top of the scroller is the active one; collapsed, none is
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!isOpen || !scroller) {
      setActiveKey(null);
      return;
    }
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const key = (entry.target as HTMLElement).dataset.detail as string;
          if (entry.isIntersecting) visible.add(key);
          else visible.delete(key);
        });
        if (isJumpingRef.current) return;
        const first = items.find(item => visible.has(item.key));
        if (first) setActiveKey(first.key);
      },
      // the ticker sits above the scroller, so the scroller's own top edge is the line; a block counts while it
      // reaches into the top third
      {root: scroller, rootMargin: '0px 0px -66% 0px'},
    );
    scroller.querySelectorAll('[data-detail]').forEach(el => observer.observe(el));
    const release = () => {
      isJumpingRef.current = false;
    };
    scroller.addEventListener('scrollend', release);
    scroller.addEventListener('touchstart', release, {passive: true});
    scroller.addEventListener('wheel', release, {passive: true});
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scrollend', release);
      scroller.removeEventListener('touchstart', release);
      scroller.removeEventListener('wheel', release);
    };
  }, [isOpen, items]);

  const detailId = (key: TDetailKey) => `day-detail-${key}`;
  const isActive = (key: TDetailKey) => activeKey === key;

  // a tap on the grown peek's preview: open at the block under the finger (the last one starting above it), with that
  // block's chip as the opener focus returns to
  const openPreviewAt = (clientY: number) => {
    const blocks = Array.from(scrollerRef.current?.querySelectorAll<HTMLElement>('[data-detail]') ?? []);
    const block = blocks.filter(el => el.getBoundingClientRect().top <= clientY).pop() ?? blocks[0];
    const key = block?.dataset.detail as TDetailKey | undefined;
    if (!key) return;
    const chip = document.querySelector<HTMLElement>(`[aria-controls="${detailId(key)}"]`);
    openerRef.current = chip;
    chip?.focus({preventScroll: true});
    jumpTo(key);
  };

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
        className="bg-surface-base shadow-sheet">
        {({isOpen: open, toggle, startDrag, guardClick}) => (
          <>
            <SheetHandle
              isOpen={open}
              onToggle={toggle}
              startDrag={startDrag}
              guardClick={guardClick}
              expandLabel="Expand day details"
              collapseLabel="Collapse day details"
              className="h-5 bg-surface-base before:-top-3"
            />

            {/* The collapsed state is one flat ticker a tonal step below the raised Quick add bar, so the Quick add bar is the primary
                surface and the ticker stays quiet: four readings split by faint hairlines, not four boxes. Open, it becomes the jump bar. */}
            <div
              onPointerDown={startDrag}
              className={cx(
                // the bottom hairline is an overlay, not a border, so the ticker keeps its 44px row collapsed
                'relative z-1 shrink-0 touch-none bg-surface-base transition-shadow duration-200 motion-reduce:transition-none',
                'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line after:transition-opacity after:duration-200 motion-reduce:after:transition-none',
                open ? 'shadow-band after:opacity-100' : 'after:opacity-0',
              )}>
              <ul
                aria-label="Day details summary"
                className="grid grid-flow-col grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)_minmax(0,1.1fr)_minmax(0,0.85fr)] divide-x divide-line/40">
                {items.map((item, index) => (
                  <li key={item.key} className="min-w-0">
                    <button
                      type="button"
                      aria-current={isActive(item.key) ? 'true' : undefined}
                      aria-label={`${DETAIL_META[item.key].label}: ${item.summary.long}`}
                      aria-controls={detailId(item.key)}
                      onClick={e => {
                        const chip = e.currentTarget;
                        guardClick(() => {
                          openerRef.current = chip;
                          // not every browser focuses a tapped button; preventScroll as the sheet is still sliding in
                          chip.focus({preventScroll: true});
                          jumpTo(item.key);
                        })();
                      }}
                      className={cx(
                        'relative flex h-11 w-full cursor-pointer flex-col items-start justify-center px-2 text-left transition-colors hover:bg-surface-raised active:bg-surface-raised focus-visible:-outline-offset-2',
                        {'pl-3': index === 0},
                        {
                          'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-action': isActive(
                            item.key,
                          ),
                        },
                      )}>
                      <span className="max-w-full truncate text-caption text-text-muted">
                        {DETAIL_META[item.key].shortLabel}
                      </span>
                      <span
                        className={cx(
                          'flex w-full items-center gap-1 text-para-s',
                          item.status === 'unavailable'
                            ? 'text-text-faint'
                            : item.status === 'filled' || isActive(item.key)
                              ? 'text-text'
                              : 'text-text-muted',
                        )}>
                        {DETAIL_META[item.key].hasMarker && item.status === 'filled' && (
                          <span aria-hidden className="size-1.5 shrink-0 bg-text" />
                        )}
                        {item.status === 'loading' ? (
                          <span aria-hidden className="h-3 w-10 animate-pulse bg-line progress-pulse" />
                        ) : (
                          <span className="truncate">{item.summary.short}</span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Collapsed, the blocks sit below the screen: inert, so Tab and screen readers skip them while the handle and
                ticker above stay live. A chip tap opens the sheet first, so the blocks are live again before its jump. */}
            <div
              ref={scrollerRef}
              {...inertProps(!open)}
              onPointerDown={e => e.stopPropagation()}
              className="relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3 pb-6">
              {items.map(item => (
                <div key={item.key} id={detailId(item.key)} data-detail={item.key} className="scroll-mt-3">
                  <SheetBlock date={date} item={item} />
                </div>
              ))}
            </div>

            {/* The grown peek's preview takes the pointer over the inert blocks (a pointer path only: the chips above
                are the keyboard and screen-reader way in): a tap opens at the block tapped, a drag drags the sheet */}
            {!open && isGrown && (
              <div
                aria-hidden
                onPointerDown={startDrag}
                onClick={e => {
                  const {clientY} = e;
                  guardClick(() => openPreviewAt(clientY))();
                }}
                style={{top: SHEET_PEEK}}
                className="absolute inset-x-0 bottom-0 z-1 cursor-pointer touch-none"
              />
            )}
          </>
        )}
      </Sheet>
    </>
  );
};

export default DetailsSheet;
