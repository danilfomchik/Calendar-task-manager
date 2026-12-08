import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useSelector} from 'react-redux';

import CheckIcon from '@/components/ui/icons/CheckIcon';
import WarningIcon from '@/components/ui/icons/WarningIcon';
import {useMediaQuery} from '@/hooks/useMediaQuery';
import {TCalendarsNotice} from '@/pages/Calendars/CalendarsPreviewContext';
import {SHEET_PEEK_GAP} from '@/pages/Calendars/constants';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {findCalendar} from '@/services/calendars';
import {formatEventsCount} from '@/services/dateUtils';
import {ACTION_HAIRLINE_BASE_CLASS} from '@/services/styles';
import {cx} from '@/services/utils';

import StatusName from './StatusName';
import {TUndoStatusProps} from './types';

// How long each notice stays: long enough to reach Undo by keyboard, and paused while pointed at or focused
const NOTICE_MS: Record<TCalendarsNotice['kind'], number> = {
  deleted: 10000,
  restored: 4000,
  created: 4000,
  refused: 8000,
};

// The page's status line (docs/design/calendars-page.md): empty at rest; after a delete, "Deleted “Work” · 7 events
// moved to No calendar." with Undo for 10 seconds, then "Restored “Work”." or why Undo could not be done; after a
// calendar is made, "Created “Home”. Pick its colour." for 4 seconds. The sentence is a polite live region (kept mounted
// and empty at rest, so each notice is announced; no gap around it, so the empty one takes no room); Undo sits outside
// it, so it isn't read as part of the sentence. Its time stops while it is pointed at or while Undo is focused. After a
// delete the page moves focus to the status line itself (`statusRef`), not to Undo, so Undo is the next Tab stop and
// Enter can't undo by accident; that focus alone doesn't stop the time.
// From lg it holds one line beside the heading, 28px high whatever it says, so nothing below moves when a notice comes
// or goes. Below lg a notice is a toast 12px above the collapsed Calendars sheet (`sheetPeek`, the sheet's live
// height), in thumb reach, drawn at the body's level so no stacking context on the page can put it under the sheet: the
// short form ("Deleted “Work”.") on phones while screen readers still hear the whole sentence, and Undo is 36px tall
// with a 44px hit area.
const UndoStatus = ({notice, statusRef, sheetPeek, onUndo, onDismiss}: TUndoStatusProps) => {
  const isWide = useMediaQuery({size: 'lg', direction: 'from'});
  const calendars = useSelector(selectCalendarsList);
  // the notice being pointed at or focused; a new notice starts its own time even under a still pointer
  const [heldNotice, setHeldNotice] = useState<TCalendarsNotice | null>(null);
  const isHeld = notice !== null && heldNotice === notice;

  useEffect(() => {
    if (!notice || isHeld) return;

    const timer = window.setTimeout(onDismiss, NOTICE_MS[notice.kind]);

    return () => window.clearTimeout(timer);
  }, [notice, isHeld, onDismiss]);

  const deleted = notice?.kind === 'deleted' ? notice.deleted : null;
  const createdName = notice?.kind === 'created' ? findCalendar(calendars, notice.id)?.name : undefined;
  const deletedCount = deleted?.calendarEvents.length ?? 0;
  // the calendar its events were moved to, by its name now; null for No calendar. Deleting any calendar replaces this
  // notice, so the target is still in the list.
  const moveTargetName =
    deleted?.events.kind === 'move' && deleted.events.to !== null
      ? (findCalendar(calendars, deleted.events.to)?.name ?? null)
      : null;

  const status = (
    <div
      ref={statusRef}
      tabIndex={-1}
      onPointerEnter={() => setHeldNotice(notice)}
      onPointerLeave={() => setHeldNotice(null)}
      // held by focus on Undo, not by the page's own focus on the line after a delete (which would hold it for good)
      onFocus={e => {
        if (e.target !== e.currentTarget) setHeldNotice(notice);
      }}
      onBlur={() => setHeldNotice(null)}
      style={isWide ? undefined : {bottom: sheetPeek + SHEET_PEEK_GAP}}
      className={cx(
        'flex min-w-0 items-center outline-none',
        isWide
          ? 'min-h-7'
          : // above the sheet's layer (z-40) and under the sidebar drawer (z-60), Popovers and Modals
            'fixed inset-x-3 z-50 md:inset-x-6',
        !isWide &&
          (notice
            ? 'min-h-12 border border-line-strong bg-surface-overlay px-3 py-1.5 shadow-[0_8px_24px_rgb(0_0_0/0.45)]'
            : 'pointer-events-none'),
      )}>
      <p
        role="status"
        className={cx(
          'flex min-w-0 flex-1 items-center gap-1.5 text-para-s lg:flex-initial',
          notice?.kind === 'refused' ? 'text-danger' : 'text-text-muted',
        )}>
        {deleted && (
          <span aria-hidden title={deleted.calendar.name} className="min-w-0 truncate sm:hidden">
            Deleted “{deleted.calendar.name}”.
          </span>
        )}
        {deleted && (
          <span className="min-w-0 truncate max-sm:sr-only">
            Deleted <StatusName name={deleted.calendar.name} />
            {deletedCount === 0 && '.'}
            {deletedCount > 0 && deleted.events.kind === 'delete' && ` and its ${formatEventsCount(deletedCount)}.`}
            {deletedCount > 0 && deleted.events.kind === 'move' && (
              <>
                {' '}
                · {formatEventsCount(deletedCount)} moved to{' '}
                {moveTargetName ? <StatusName name={moveTargetName} /> : 'No calendar'}.
              </>
            )}
          </span>
        )}
        {notice?.kind === 'restored' && (
          <>
            <span className="shrink-0">
              <CheckIcon size="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              Restored <StatusName name={notice.name} />.
            </span>
          </>
        )}
        {createdName && (
          <>
            <span className="shrink-0">
              <CheckIcon size="size-4" aria-hidden />
            </span>
            <span className="min-w-0">
              Created <StatusName name={createdName} />. Pick its colour.
            </span>
          </>
        )}
        {notice?.kind === 'refused' && (
          <>
            <span className="shrink-0">
              <WarningIcon size="size-4" />
            </span>
            <span className="min-w-0">{notice.message}</span>
          </>
        )}
      </p>

      {deleted && (
        <button
          type="button"
          onClick={onUndo}
          className={cx(
            ACTION_HAIRLINE_BASE_CLASS,
            'relative ml-3 inline-flex h-7 shrink-0 px-3 text-para-s before:absolute before:-inset-y-2 before:inset-x-0 max-lg:h-9 lg:before:hidden',
          )}>
          Undo
        </button>
      )}
    </div>
  );

  return isWide ? status : createPortal(status, document.body);
};

export default UndoStatus;
