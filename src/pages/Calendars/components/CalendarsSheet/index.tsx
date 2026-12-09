import {PointerEvent} from 'react';

import MonthMix from '@/components/common/MonthMix';
import Sheet from '@/components/common/Sheet';
import SheetHandle from '@/components/common/Sheet/SheetHandle';
import {useSheetScrollGestures} from '@/components/common/Sheet/useSheetScrollGestures';
import CheckIcon from '@/components/ui/icons/CheckIcon';
import PlusIcon from '@/components/ui/icons/PlusIcon';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import {NEW_CALENDAR_TRIGGER_ATTRIBUTE, REORDER_HANDLE_ATTRIBUTE} from '@/pages/Calendars/constants';
import {NO_CALENDAR_ENTRY} from '@/services/constants';
import {eventsNoun, formatCalendarsCount} from '@/services/dateUtils';
import {inertProps, stopPropagation} from '@/services/dom';
import {cx} from '@/services/utils';

import {TCalendarsSheetProps} from './types';

// The calendar list below lg: a Bottom sheet docked at the foot of the screen, with everything Home's day sheet and the
// Day page's Details sheet do (the shared Sheet and useSheetScrollGestures): drag or flick it, tap its handle or title,
// Esc or the dimmed page close it; open, a scroll up from the list's top closes it.
// The header is its own band on the overlay surface, lifted over the list by a short shadow, as Home's, and the same
// collapsed and open: "4 calendars" with the green add at its right, the month's Month mix right under them (the picked
// calendar's segment outlined in ink), and the month's total under the mix, which it sums. It names the calendars once,
// by count and share: picking one is the list's job, one tap away. Collapsed, the sheet shows that header and nothing
// of the list (inert below the screen until the sheet opens), grown to whatever room the month grid leaves under it.
// Open, a save made there (a reorder) shows "Saved" before the add, since the hero that otherwise says it is under the
// sheet. The open sheet stops a little below the page header, so Back stays in view.
const CalendarsSheet = ({
  calendars,
  selectedId,
  peek,
  monthTotal,
  monthCounts,
  isOpen,
  onOpenChange,
  onAdd,
  children,
}: TCalendarsSheetProps) => {
  const isMdUp = useMediaQuery({size: 'md', direction: 'from'});
  const {label} = useCalendarsMonth();
  const {savedId, draft} = usePreview();
  // the calendars as the page shows them (a colour being previewed included), "No calendar" last
  const mixEntries = [
    ...calendars.map(({id, color}) => ({id, color: draft?.id === id ? draft.color : color})),
    NO_CALENDAR_ENTRY,
  ];
  const {getListGestureProps} = useSheetScrollGestures({isOpen, setOpen: onOpenChange});
  // the page header (64px, 72px from md) and a strip of the page above the open sheet
  const topGap = (isMdUp ? 72 : 64) + 12;

  return (
    <Sheet
      label="Calendars"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      peek={peek}
      isPeekAnimated
      modal
      topGap={topGap}
      layerClassName="fixed z-40 lg:hidden"
      className="bg-surface-raised shadow-sheet">
      {({isOpen: isSheetOpen, toggle, startDrag, guardClick}) => {
        const listGestureProps = getListGestureProps({startDrag, guardClick});

        // a row's grip is the reorder's alone: the press neither drags the sheet nor reaches it
        const handleListPointerDown = (e: PointerEvent<HTMLDivElement>) => {
          if ((e.target as Element).closest(`[${REORDER_HANDLE_ATTRIBUTE}]`)) {
            e.stopPropagation();
            return;
          }

          listGestureProps.onPointerDown(e);
        };

        return (
          <>
            {/* collapsed, the band is the whole peek, so none of the list shows under it */}
            <div
              style={isSheetOpen ? undefined : {minHeight: peek}}
              className="relative z-1 flex shrink-0 flex-col border-b border-line bg-surface-overlay shadow-band">
              <SheetHandle
                isOpen={isSheetOpen}
                onToggle={toggle}
                startDrag={startDrag}
                guardClick={guardClick}
                expandLabel="Expand calendars"
                collapseLabel="Collapse calendars"
                className="h-5 before:top-0"
              />

              {/* under the handle, all of the band drags the sheet; its buttons stop the drag */}
              <div onPointerDown={startDrag} className="flex touch-none flex-col px-4 pb-5">
                <div className="flex h-16 items-center gap-3">
                  <button
                    type="button"
                    aria-expanded={isSheetOpen}
                    onClick={guardClick(toggle)}
                    className="min-w-0 flex-1 cursor-pointer truncate text-left font-headline text-figure text-text tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
                    {/* the page's heading in the same words and face as the list's from lg ("8 calendars") */}
                    {formatCalendarsCount(calendars.length)}
                  </button>

                  {isSheetOpen && savedId && (
                    <span className="inline-flex shrink-0 animate-fade-in items-center gap-1 text-para-s text-text">
                      <span className="text-action">
                        <CheckIcon size="size-4" aria-hidden />
                      </span>
                      Saved
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label="New calendar"
                    {...{[NEW_CALENDAR_TRIGGER_ATTRIBUTE]: ''}}
                    onPointerDown={stopPropagation}
                    onClick={onAdd}
                    // named in words, not a bare plus, so it reads as the page's one action at a glance
                    className="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 bg-action pr-4 pl-3 text-para-s font-medium text-action-ink transition-[filter] hover:brightness-110 active:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action">
                    <PlusIcon size="size-5" strokeWidth={2} aria-hidden />
                    New
                  </button>
                </div>

                {/* the month's Month mix: the picked calendar's segment outlined in ink, so the bar points at the
                    hero's calendar, and the total it sums right under it */}
                <MonthMix
                  entries={mixEntries}
                  counts={monthCounts}
                  outlinedId={selectedId ?? undefined}
                  className="h-2 gap-0.5"
                />
                <p className="mt-2 h-4 truncate text-caption leading-4 text-text-muted tabular-nums">
                  {monthTotal} {eventsNoun(monthTotal)} in {label}
                </p>
              </div>
            </div>

            {/* the list, below the screen while collapsed: inert, so Tab and screen readers skip it while the header
                stays live; the green add opens the sheet before it asks for the New calendar field */}
            <div
              {...inertProps(!isSheetOpen)}
              {...listGestureProps}
              onPointerDown={handleListPointerDown}
              className={cx(
                'min-h-0 flex-1 px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-6',
                isSheetOpen ? 'overflow-y-auto' : 'touch-none overflow-y-hidden',
                listGestureProps.className,
              )}>
              {children}
            </div>
          </>
        );
      }}
    </Sheet>
  );
};

export default CalendarsSheet;
