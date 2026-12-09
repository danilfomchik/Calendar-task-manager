import {KeyboardEvent, useEffect, useLayoutEffect, useRef} from 'react';
import {useSelector} from 'react-redux';
import {Link, useMatch} from 'react-router';

import {FOCUSABLE_SELECTOR} from '@/components/common/Modal/constants';
import MonthSmallCalendar from '@/components/common/MonthSmallCalendar';
import SidebarToggle from '@/components/common/SidebarToggle';
import {useIsSidebarDrawer} from '@/hooks/useIsSidebarDrawer';
import {selectIsSidebarOpen} from '@/redux/sidebar/selectors';
import {onToggleSidebar} from '@/redux/sidebar/sidebarSlice';
import {useAppDispatch} from '@/redux/store';
import {APP_TITLE} from '@/services/constants';
import {inertProps} from '@/services/dom';
import {cx} from '@/services/utils';
import {RouterPaths} from '@/types/types';

import AppNav from './components/AppNav';
import MyCalendarsList from './components/MyCalendarsList';

const Aside = () => {
  const dispatch = useAppDispatch();
  const isOpen = useSelector(selectIsSidebarOpen);
  const asideRef = useRef<HTMLElement>(null);
  const isCalendarsPage = useMatch(RouterPaths.calendars) !== null;
  // below lg the sidebar is an overlay drawer over the page, a dialog in all but name
  const isDrawer = useIsSidebarDrawer();

  // Closed, the sidebar is off canvas at every width, so it is inert: its mini month and calendar list leave the tab
  // order and the accessibility tree. Closed from its own toggle, focus moves to the page's visible Show sidebar toggle
  // instead of falling to the body. A layout effect, so it reads the focus before the browser drops it from the inert
  // subtree.
  useLayoutEffect(() => {
    const aside = asideRef.current;
    if (isOpen || !aside?.contains(document.activeElement)) return;

    const outsideToggle = [...document.querySelectorAll<HTMLElement>('[data-sidebar-toggle]')].find(
      toggle => !aside.contains(toggle) && toggle.getClientRects().length > 0,
    );
    outsideToggle?.focus();
  }, [isOpen]);

  // The open drawer behaves like the page's other layers: focus moves into it (the current place in its navigation,
  // else its first link), Esc closes it (focus then goes back to the page's toggle, above), and Tab cycles inside it
  useEffect(() => {
    const aside = asideRef.current;
    if (!isDrawer || !isOpen || !aside) return;

    const current = aside.querySelector<HTMLElement>('nav [aria-current="page"]') ?? aside.querySelector('nav a');
    current?.focus({preventScroll: true});

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;

      e.preventDefault();
      dispatch(onToggleSidebar());
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isDrawer, isOpen, dispatch]);

  const handleTabKey = (e: KeyboardEvent<HTMLElement>) => {
    if (!isDrawer || e.key !== 'Tab') return;

    const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      control => !control.matches(':disabled') && control.getClientRects().length > 0,
    );
    const first = controls[0];
    const last = controls[controls.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const handleToggle = () => {
    dispatch(onToggleSidebar());
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-surface-sunken/80 z-60 lg:hidden" onClick={handleToggle}></div>}

      <aside
        ref={asideRef}
        {...inertProps(!isOpen)}
        onKeyDown={handleTabKey}
        className={cx(
          // Below lg (phones and tablets) the sidebar is an overlay drawer with touch-sized targets, wide enough for
          // 44px mini-calendar days (7 x 44 + gaps + padding); from lg it is the 240px column the page is offset by
          // (lg:ml-60). SidebarScreenSync opens and closes it across the same breakpoint.
          'fixed left-0 top-0 bottom-0 w-86 max-w-[calc(100vw-1rem)] lg:w-60 lg:max-w-60 py-5 overflow-y-auto overscroll-contain border-r border-line bg-surface-sunken transition-transform duration-200 ease-out translate-x-0 z-70',
          {
            '-translate-x-full': !isOpen,
          },
        )}>
        <div className="flex items-center justify-between gap-3 px-4 pb-5">
          <Link to="/" className="max-lg:flex max-lg:min-h-11 max-lg:items-center text-h4 text-text">
            {APP_TITLE}
          </Link>
          <SidebarToggle />
        </div>

        <AppNav />

        {/* Not on the Calendars page, which lists the calendars and their counts itself for a month of its own: the mini
            month follows Home's month and picks Home's date, and the calendar filter only filters Home and the Day page */}
        {!isCalendarsPage && (
          <>
            <MonthSmallCalendar className="border-b border-line" />
            <MyCalendarsList />
          </>
        )}
      </aside>
    </>
  );
};

export default Aside;
