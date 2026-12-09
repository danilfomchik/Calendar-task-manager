import {useCallback, useEffect, useRef, useState} from 'react';
import {useSelector} from 'react-redux';

import {TNameSubmitVia} from '@/components/common/CalendarNameField/types';
import {useDocumentTitle} from '@/hooks/useDocumentTitle';
import {usePreview} from '@/pages/Calendars/CalendarsPreviewContext';
import CalendarsHeader from '@/pages/Calendars/components/CalendarsHeader';
import {CALENDARS_SHEET_PEEK} from '@/pages/Calendars/components/CalendarsSheet/constants';
import CalendarsWorkspace from '@/pages/Calendars/components/CalendarsWorkspace';
import UndoStatus from '@/pages/Calendars/components/UndoStatus';
import {CALENDAR_PICK_ATTRIBUTE, STICKY_HEAD_HEIGHT_CLASS, STICKY_HEAD_OFFSET_CLASS} from '@/pages/Calendars/constants';
import {useCalendarReorder} from '@/pages/Calendars/useCalendarReorder';
import {useIsStuck} from '@/pages/Calendars/useIsStuck';
import {restoreCalendar} from '@/redux/myCalendars/actions';
import {selectCalendarsList} from '@/redux/myCalendars/selectors';
import {TCalendarId, TDeletedCalendar} from '@/redux/myCalendars/types';
import {useAppDispatch} from '@/redux/store';
import {getCalendarNameError} from '@/services/calendars';
import {getScrollBehavior} from '@/services/dom';
import {cx} from '@/services/utils';

// Where focus goes once the page has re-rendered after a delete (the status line, with Undo next) or after a calendar
// is made or restored (its row)
type TPendingFocus = {kind: 'status'} | {kind: 'calendar'; id: TCalendarId};

// The Calendars page's content, inside the page's month and preview providers (CalendarsPage): the sticky head with
// the status line, and the workspace. It owns what crosses the workspace: the picked calendar, where focus goes after a
// delete, a made calendar or an Undo, and the hosts the hero draws its compact bar and docked name into.
const CalendarsContent = () => {
  useDocumentTitle('Calendars');

  const calendars = useSelector(selectCalendarsList);
  const listRef = useRef<HTMLUListElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const {rowReorder, announcement, hintId} = useCalendarReorder(calendars, listRef);
  const dispatch = useAppDispatch();
  const {notice, setNotice, markSaved} = usePreview();
  const pageRef = useRef<HTMLDivElement>(null);
  // the calendar the hero shows; null (or one since deleted) means the first
  const [selectedId, setSelectedId] = useState<TCalendarId | null>(null);
  const pendingFocus = useRef<TPendingFocus | null>(null);
  // The strip the hero's collapsed bar is drawn into: zero height, sticky just under the sticky head, full width. It
  // sits at the very top of the page so that its resting place is the top edge too: a bar still lifting out after a
  // jump back up (Customise, a flick) leaves from where it was shown, not from over the list and hero.
  const [barHost, setBarHost] = useState<HTMLDivElement | null>(null);
  // below lg, the slot in the sticky header where the hero docks the calendar's name
  const [dockHost, setDockHost] = useState<HTMLDivElement | null>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const isHeadStuck = useIsStuck(headRef);
  // below lg, the collapsed Calendars sheet's live height, which the Undo toast sits above
  const [sheetPeek, setSheetPeek] = useState(CALENDARS_SHEET_PEEK);

  // Arriving from the sidebar link leaves focus in the sidebar: hand it to the page, so the next Tab reaches its
  // controls
  useEffect(() => {
    headingRef.current?.focus({preventScroll: true});
  }, []);

  // After a delete, a made calendar or an Undo, once the page shows the result: the status line (so Undo is the next
  // Tab stop), or the calendar's list row beside the hero (from lg; below lg, where the list is in the closed sheet,
  // the heading)
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;

    pendingFocus.current = null;

    if (target.kind === 'status') {
      statusRef.current?.focus({preventScroll: true});

      return;
    }

    // its row beside the hero from lg; below lg the row is in the closed (inert) Calendars sheet, so the heading
    const row = [
      ...(pageRef.current?.querySelectorAll<HTMLElement>(`[${CALENDAR_PICK_ATTRIBUTE}="${CSS.escape(target.id)}"]`) ??
        []),
    ].find(element => !element.closest('[inert]'));

    (row ?? headingRef.current)?.focus({preventScroll: !row});
  });

  const dismissNotice = useCallback(() => setNotice(null), [setNotice]);

  // A calendar was created in the list: it is picked (so the hero shows it, ready for a colour), the status says so,
  // and focus goes to its row unless the name was left by tapping elsewhere (then nothing moves under the pointer)
  const handleCreated = (id: TCalendarId, via: TNameSubmitVia) => {
    setSelectedId(id);
    setNotice({kind: 'created', id});
    markSaved(id, {announce: false, caption: false});

    if (via !== 'blur') pendingFocus.current = {kind: 'calendar', id};
  };

  // A calendar was deleted (always the one in the hero): the hero moves to the calendar that took its place in the list
  // (else the one before it), the page goes back to its top, where the Undo status says what happened, and focus to the
  // status line, so it doesn't drop with the closed dialog and Undo is the next Tab stop
  const handleDeleted = (deleted: TDeletedCalendar) => {
    const rest = calendars.filter(({id}) => id !== deleted.calendar.id);

    setSelectedId(rest[Math.min(deleted.index, rest.length - 1)]?.id ?? null);
    setNotice({kind: 'deleted', deleted});
    pendingFocus.current = {kind: 'status'};
    pageRef.current?.closest('main')?.scrollTo({
      top: 0,
      behavior: getScrollBehavior(),
    });
  };

  // Undo: the calendar and its events come back as they were and it is picked again. A calendar made meanwhile with
  // its name blocks it (names are unique): the status says so instead.
  const handleUndo = () => {
    if (notice?.kind !== 'deleted') return;

    const {calendar} = notice.deleted;
    const nameError = getCalendarNameError(calendars, calendar.name);

    if (nameError) {
      setNotice({kind: 'refused', message: `Can’t undo: ${nameError} Rename it first.`});

      return;
    }

    dispatch(restoreCalendar(notice.deleted));
    setSelectedId(calendar.id);
    setNotice({kind: 'restored', name: calendar.name});
    markSaved(calendar.id, {announce: false, caption: false});
    pendingFocus.current = {kind: 'calendar', id: calendar.id};
  };

  return (
    <div ref={pageRef} className="flex min-h-full flex-col">
      <div ref={setBarHost} className={cx('sticky h-0', STICKY_HEAD_OFFSET_CLASS)} />
      <CalendarsHeader dockRef={setDockHost} />

      <div className="flex w-full flex-1 flex-col px-3 pt-2 md:px-6 md:pt-3 lg:pb-6">
        {/* From lg the head stays at the top while the page scrolls, full width (out of the padding), a hairline under
            it once content passes beneath; the compact bar docks right under it. Below lg it takes no room: the header
            stays pinned instead and notices are a toast over the Calendars sheet (UndoStatus draws it at the body's
            level), so the calendar's name is the first thing on the screen. The page's heading ("4 calendars") heads
            the list (CalendarsWorkspace) */}
        <div
          ref={headRef}
          className={cx(
            'sticky top-0 z-30 -mx-3 flex items-center justify-end gap-4 border-b bg-surface-base px-3 max-lg:static max-lg:h-0 max-lg:border-0 md:-mx-6 md:gap-6 md:px-6',
            STICKY_HEAD_HEIGHT_CLASS,
            isHeadStuck ? 'border-line' : 'border-transparent',
          )}>
          <UndoStatus
            notice={notice}
            statusRef={statusRef}
            sheetPeek={sheetPeek}
            onUndo={handleUndo}
            onDismiss={dismissNotice}
          />
        </div>

        <p id={hintId} hidden>
          Drag to reorder, or press the Up and Down arrow keys.
        </p>
        <p role="status" className="sr-only">
          {announcement}
        </p>

        <CalendarsWorkspace
          dockHost={dockHost}
          calendars={calendars}
          listRef={listRef}
          headingRef={headingRef}
          rowReorder={rowReorder}
          barHost={barHost}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onDeleted={handleDeleted}
          onCreated={handleCreated}
          onSheetPeekChange={setSheetPeek}
        />
      </div>
    </div>
  );
};

export default CalendarsContent;
