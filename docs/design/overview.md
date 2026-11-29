# Design overview

The shared design language of the app. Each page document describes only what is specific to that page and links back here; rules that apply everywhere live here and are not repeated.

| Document                               | Covers                                                                                             |
| -------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [home-redesign.md](./home-redesign.md) | Month grid, header, Agenda panel, Bottom sheet, sidebar. Also defines the visual system.           |
| [day-redesign.md](./day-redesign.md)   | Day page: masthead and Week strip, events total, Quick add, details drawer, sidebar mini-calendar. |
| [`GLOSSARY.md`](../../GLOSSARY.md)     | Domain terms used in the docs, the code and the UI.                                                |
| [`docs/adr/`](../adr)                  | Hard-to-reverse decisions (for example Open-Meteo for Day conditions).                             |

Keep it this way: a design concept goes in the page document that owns it, a shared rule goes here, a term goes in the glossary, and only a hard-to-reverse trade-off becomes an ADR. Update the documents in the same change as the behaviour.

## 1. Principles

1. **Dark, square, hairline, technical.** No rounded cards; hairline borders; round shapes only for dots. Dark theme only (declared as `color-scheme: dark` on `:root` and in `index.html`, so native scrollbars, form controls and autofill are dark too); tokens are named by role, including elevation (`shadow-sheet`, `shadow-modal`, `shadow-fab`, `shadow-popover`, `shadow-dropdown`, `shadow-float`; no `shadow-[…]` or stock `shadow-lg` for elevation) and the grid chip's fill (`chip`), so a light theme or user palette later is a token change.
2. **Two colour channels that never mix.** _Calendar colour_ appears only on event marks (chips, dots, bars, Calendar mix segments, Quick add dots and its border), through the `--calendar-color` custom property. _Interface colour_ is **green = action** (buttons, selection, focus, open-state toggles) and **blue = info / today** (today). Calendar colours will become user-chosen, so they must never be mistakable for chrome. The rule is measured, not judged by eye: every calendar colour stays at least `MIN_CALENDAR_INTERFACE_DELTA_E` (0.15 ΔEOK, straight-line OKLab distance) from action green `#35e08a`, info blue `#5aa2ff` and danger rose `#fb7185`, checked by `getInterfaceColorCollisions` in `src/services/colorDistance.ts` (a dev-only assertion in `main.tsx` covers `defaultCalendars`; the planned theme palettes must use the same check). The default calendars therefore avoid the green and blue hue families: Work violet `#8b5cf6`, Personal magenta `#e046e8`, Health yellow `#facc15`, Holidays rust `#c2410c`. Destructive controls and errors use the `danger` rose, shown on the Day event Delete button.
3. **Meaning is never colour alone.** Every colour signal has a second one: a filled numeral (Home's Month grid, mini-calendar, month picker and the Day page Week strip) plus a "Today" label for today, a 2px frame for the selected day, no Calendar mix on an empty day (with a lighter numeral), a dashed outline plus hollow bar plus italic text for a Dimmed event, names in `title` / sr-only text for calendar dots. Day cells are labelled "Monday 9 November, 3 events".
4. **Totals ignore the Calendar filter, lists dim.** The filter produces Dimmed events (visible, never hidden, disabled). Counts, summaries and Calendar mix always count everything.
5. **The selected or viewed day is a place, not a hidden state.** On Home the selected date lives in Redux and opens the Agenda panel; on the Day page the URL (`/day/YYYY-MM-DD`) is the Viewed day and nothing keeps a second copy. Browsing (swiping a week, stepping the sidebar month) never changes it; only picking a day does.
6. **Primary actions are reachable by touch and keyboard.** Nothing is hover-only. Mobile controls are 44px targets (a Quick add dot is 28px wide by 44px high).

## 2. Visual system

The tokens and the motion rules are defined in [home-redesign.md](./home-redesign.md) section 3 and in `src/index.css`; type is in [typography.md](./typography.md). Summary:

- **Tokens** (`@theme`): surfaces `surface-base/-sunken/-raised/-overlay`, lines `line/line-strong`, text `text/-muted/-faint`, `action`, `info`. Use them as Tailwind utilities; do not hard-code hex values.
- **Type**: two voices, no monospace face and no `text-transform`. Inter Tight sets all text through the role tokens (`text-h1`…`text-h6`, `text-para-*`, `text-caption`); Big Shoulders Display (`font-headline`) is the Headline voice for display sizes only: the month title (`text-title`), the hero day numerals (`text-numeral-*`) and the events total (`text-figure`); dates drop leading zeros (`D`, not `DD`). See [typography.md](./typography.md).
- **Focus**: global 2px green `:focus-visible` outline on every interactive element, never swapped for a 1px border or shadow. Where the 2px offset would clip in a scroll box or merge with a border, a control keeps the outline at offset 0 (`focus-visible:outline-offset-0!`; the global rule is unlayered, so the override needs `!`). Exceptions: text fields (one green ring on the field instead of the outline) and elements focused only from script (the Popover panel, the Holiday line slot, the skip link's Month grid target), which show a green border or nothing instead of ringing a whole region.
- **Motion**: 150-300 ms, transform and opacity, nothing on page load. A global base layer gives every `button`, `a[href]`, `[role=button]`, `summary` and `label` a 150 ms ease-out transition on colour, border, opacity, shadow and transform, so hover and press states never snap. `animate-fade-in` (300 ms opacity) is available for content that appears. Reduced motion zeroes all of it, and motion-library animations also check `useReducedMotion`; the one exception is loading indicators (spinners, skeletons, the Locating crosshair), which take `progress-pulse` so their spin or pulse becomes a slow in-place opacity pulse instead of freezing, and still read as in progress.
- **Dates**: a day is written in one of two forms, weekday first and the day before the month, no comma, no leading zero: **long** "Thursday 26 November" (`DAY_LONG_FORMAT`, `dddd D MMMM`) for headings and accessible names, and **compact** "Thu 26 Nov" (`DAY_COMPACT_FORMAT`, `ddd D MMM`) where space is tight (lists, controls). `formatDay(date, 'long' | 'compact')` in `services/dateUtils.ts` adds the year when it is not the current one. Display layouts that set the parts apart (the Viewed day cell, Home's day heading, the Free day poster) keep the same order. Browser tab titles always carry the year.
- **Icons**: small 16px line icons that follow `currentColor` (`components/ui/icons`), never Unicode glyphs or emoji. A panel icon whose rail is filled means "open".

## 3. Patterns shared across pages

- **Layered mobile panels.** Both pages put secondary content in a draggable **Bottom sheet** over the page (Home: the day's events; Day: the Details sheet), with the same drag, velocity and snap rules, and instant movement under reduced motion. The Day page's closed sheet is an always-visible ticker in a solid docked bar (top border, `surface-sunken`, safe-area padding) so scrolling content never shows through around it.
- **Week and month browsing without selecting.** The Day page Week strip (chevrons on desktop, swipe on mobile) and the sidebar mini-calendar's month buttons browse without changing the Viewed day or Home's Month grid. A **Back to {day}** control returns to the viewed week; **Today** drops all browsing. See "Today" below.
- **Today.** The Today actions (header Today on Home, masthead Today on the Day page) all dispatch `requestToday` from the date slice. That bumps `todayRequests`, which the sidebar mini-calendar watches to drop its own month browsing; the Day masthead also resets its week offset. Any new Today control must do the same.
- **Sidebar mini-calendar** (`components/common/MonthSmallCalendar`). One component on both pages. The shown month starts from the Viewed day (Day) or Home's visible month and the month-step buttons browse from there on both pages. Day buttons carry labels and event dots; the grid is one tab stop with arrow-key movement. A click opens the day (Day) or selects it and re-opens the Agenda panel (Home).
- **Optional blocks fail visibly and recoverably.** Optional data blocks (the Holiday line on Home; AI insights and Conditions on the Day page) show a skeleton while loading (loaded AI insights take their natural height), and on a failed or timed-out request a rose error row with a warning icon, the problem in words and **Retry** (a spinner while retrying; Retry stays focusable and keyboard focus moves on when the row is replaced). They render nothing for an unsupported date or when the feature is off, and prompt only for a deliberate state such as "Set location".
- **Persistence stays out of the reducers.** Slices persist through listener middleware (see `CLAUDE.md`); a new feature that stores data adds a listener, not storage calls in components.

## 4. Accessibility baseline

AA text contrast on dark surfaces; one `<h1>` per page; labelled day cells with `aria-current="date"` on the Viewed day; toggles use `aria-pressed` / `aria-expanded`; closed drawers and sheets are `inert` and focus returns to the trigger on close; Escape closes panels; visible green focus ring everywhere; 44px mobile targets; no colour-only meaning; reduced motion respected. Every page names itself in the browser tab as "<page> · Calendar" through `useDocumentTitle` (`src/hooks`): the Visible month on Home ("November 2026"), the Viewed day on the Day page ("Thursday 26 November 2026"), "Page not found" / "Something went wrong" on the error pages, so tabs and history tell pages apart. "Calendar" is a placeholder until the product is named (`PRODUCT.md`).

## 5. Verification

There is no test runner. After a design change: check desktop width and a 390px viewport with seeded events in all four calendars, a keyboard-only pass, reduced motion, and contrast and target-size spot checks. `npm run build`, `npm run lint:all` (0 warnings) and formatting must pass. Page-specific checklists are in each page document.

## 6. Adding to the docs

- New page or area: add `docs/design/<area>-redesign.md` with problems and decisions, key concepts, layout, components, state, accessibility, verification and open follow-ups, and link it in the table above and in `CLAUDE.md`.
- New shared rule: add it here and remove any duplicate from the page documents.
- New domain term: `GLOSSARY.md`, definitions only.
- Hard-to-reverse, surprising trade-off: `docs/adr/NNNN-title.md`.
