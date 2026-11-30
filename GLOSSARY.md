# Calendar Task Manager

Glossary of domain terms used in this project.

## Language

**Visible month**:
The month the calendar is currently showing, as named in the header.

**Month grid**:
The full 6×7 view of the Visible month, including dimmed days from neighbouring months.

**Month swipe**:
A horizontal gesture on the Month grid, on mobile only, that moves the Visible month to the previous or next month. It changes the Visible month and does not change the selected date.

**Agenda panel**:
The desktop panel beside the Month grid that lists the events of the selected day and lets the user open that day, add an event to it, edit one of its events, or edit its Day note in place. Clicking an event in the Month grid selects its day and points out that event here; editing starts from the panel. Its header shows the day's events total, the Calendar mix and the Holiday line; the Day note sits at its foot. It can be closed, and shown again from the header.

**Bottom sheet**:
The mobile sheet over the Month grid that lists the events of the selected day, with the same events total, Calendar mix, Holiday line and Day note as the Agenda panel. The user can pull it up to read more or push it down to see more of the calendar. The Day page's **Details sheet** is built the same way.

**Free day**:
A selected day with no events, as the Agenda panel and the Bottom sheet show it: their events total reads "Free day" instead of "0 events", and the body leads with what is coming instead of saying the day is empty again: the **Next event** (the first event after the day), then **After that**, the next few days with events after it, each opening that day. Both ignore the Calendar filter. On the Day page the events board reads "Free day" with one empty slot in place of its rows (pointing to Quick add, or on a past day only saying nothing was planned), then leads with the **Next event** too, and with **After that** while Coming up is not on screen (the Details drawer shut, or phones); the Weather, Coming up and the notices stay as on any day.

**First run**:
The state with no events anywhere. The Agenda panel and Bottom sheet hold its one empty state (how adding works, and on desktop an "Add to <day>" button; on mobile it points to the + docked beside the Bottom sheet's date); Home shows no empty-month note.

**Calendar filter**:
The set of Active calendars chosen in the sidebar. A user can have several Active calendars at once. Lives for the session only.

**Active calendar**:
A calendar that is currently in the Calendar filter.

**Clear filter**:
The sidebar action that removes every Active calendar at once, leaving the Calendar filter empty.

**Dimmed event**:
An event whose calendar is not an Active calendar while the Calendar filter is non-empty. It stays visible but greyed out and non-interactive; it is never hidden.

**Viewed day**:
The date the Day page is showing, taken from its URL (`/day/YYYY-MM-DD`). It is separate from the selected date on Home.

**Week strip**:
The row at the top of the Day page showing the Viewed day's week, Monday to Sunday. The first row of the Day board: each day is a board cell with its numeral in the Headline face. The Viewed day is the lit cell, expanded, with its numeral in the action colour, weekday, month and year; the other days are compact cells showing their Calendar mix (grey on past days), and clicking one opens that day. On desktop, chevrons at either end show the previous or next week; on mobile, a swipe does the same; neither changes the Viewed day.

**Quick add**:
The bar on the Day page that adds an event to the Viewed day from just a title and a calendar choice. Its calendar defaults to the single Active calendar when exactly one is chosen, otherwise the calendar last used with Quick add in this session, otherwise the first calendar. An empty title is not added. For anything more, the user opens the full event form.

**Day board**:
The body of the Day page, set as a board under the Week strip: Quick add and the events board (the day's events total over one framed list of event rows, numbered once there are two or more: the event's place in the day over its calendar's colour, then title, calendar name and description; a Dimmed event stays as a disabled row with its colour hatched), beside the **Details drawer**. On phones the drawer's blocks are the **Details sheet** instead. On phones Quick add and the collapsed Details sheet stay put at the foot of the screen while only the events board scrolls.

**Details drawer**:
The column beside the events board on desktop holding the day's blocks, in order: **Weather** (the day's Conditions), **Coming up** (Upcoming), **About this day** (AI insights) and the **Day note**, each its own block. It is as tall as the visible page and stays in view while the page scrolls; its blocks keep their own height from the top, and it does not scroll itself (only once the user has folded blocks by hand, or when the most recently kept block and the block cut short alone outgrow the room). When its blocks no longer fit, the less important ones fold to their header, showing a one-line reading, and unfold when room returns. Once the user has folded any block by hand, nothing else folds for them: the user has chosen what to hide, so any remaining overflow is handled by cutting one block short with **Show all**, which opens it in full in a popover (for the Day note, still editable there). The blocks the user unfolded by hand or used on this day (Weather's Change, About this day's Retry, the Day note once its text has outgrown the room) are kept open, so opening a second block never folds the first; when one must still be cut short, it is the most recently kept. Merely clicking into a block never rearranges the drawer. Hand folds are kept. About this day starts folded when the AI has no answer a Retry could fetch now (its request limit is reached, its key is refused, or a Retry already failed), its band saying why ("Limit reached", "Not set up", "Unavailable"). It can be closed to a slim full-height rail, and that choice is kept too.

**Details sheet**:
The phone form of the Details drawer: a sheet like the Bottom sheet that stays visible at the foot of the Day page, above Quick add. Collapsed, it shows a strip with the day's **Lead block** beside a **Detail chip** for each other block; the lead block or a chip opens the sheet at its block. Open, the blocks are stacked with the lead block first and unfolded and the others folded to their header, and each can be folded and unfolded like in the Details drawer. On a short day the collapsed sheet rises to meet the events board as a preview of its first block, fading out over an "All details" cue; reaching into the preview (a tap, a drag up, a scroll) opens the sheet. It sinks back as the board grows. On a Free day it leaves Coming up out, since the board already shows what comes next.

**Lead block**:
The block that leads the collapsed Details sheet for a day, with its reading large enough to read at a glance: Coming up when something is coming, otherwise Weather when there is a forecast, otherwise the first block shown.

**Detail chip**:
A block of the Details sheet other than the Lead block, shown in the collapsed strip as an icon over one word, plain when the block holds something and faint when it is empty.

**Conditions**:
The weather for the Viewed day at the user's location, shown in the Details drawer as **Weather**: the sky and the day's lowest and highest temperature, led on today by the temperature now. The location is the user's saved one (the device position or a searched city), else an **Approximate location** near the browser's time zone, shown at once and labelled as approximate. The browser is asked for the device position once, and a position that arrives replaces the approximate one. The user can search for a city, or ask again for the device position, at any time. Only if no location can be found at all does it show a "Set location" prompt; for days outside the weather service's range it is hidden.

**Approximate location**:
The city nearest the browser's time zone, used by Conditions until a saved location exists. It is never saved and is always labelled as approximate.

**Upcoming**:
On the Day page, the **Coming up** section of the Day board, listing the next three days after the Viewed day that have events, within 30 days. Each day is a group: its date and a few of its events, each in its calendar's colour, with a "+N more" under them for the rest; the group opens that day. The free day's After that on the Day board reads the same way. It ignores the Calendar filter.

**Calendar mix**:
The day's events split by calendar, in the Agenda panel, the Bottom sheet and the Day page: one segment per calendar, sized by its share of the day's events, so it shows which calendars dominate the day. It ignores the Calendar filter; a filtered-out calendar is shown hatched rather than removed, so the day keeps its shape. A day with no events has no Calendar mix; its place stays empty. Also shown on the Day page, in the Week strip cells and, on mobile, above the events board.

**Holiday line**:
The one line in the header of the Agenda panel and the Bottom sheet that names the selected day's holiday, taken from the same answer as AI insights. It shows only the name, labelled as AI output with where the holiday is observed (a country, or worldwide); selecting it opens a popover with that answer in full (name, description and the fact). It is blank when the day has no holiday or AI insights are switched off; when the answer fails it says so and offers Retry. Its space is kept free whenever AI insights are on, so the events below do not move when a day is selected.

**Day note**:
One plain-text note per date, kept in its own block at the foot of the Details drawer (and the Details sheet) and saved automatically as the user writes. It is also written in place in the Agenda panel and the Bottom sheet, as a single row that grows with the text while it is written and shows two lines at rest, with Show more for a longer note; the note is the same one in both places. An emptied note is removed, and the note can also be removed in one click. A Day note is not an event: it never appears in the Month grid, the Calendar mix or any event count.

## Rules

- A Month swipe behaves exactly like the header arrows: it changes the Visible month and leaves the selected date untouched.
- Every change of the Visible month after Home opens is announced to screen readers by its name and year, whatever caused it.
- Today changes both: it shows today's month and selects today. When the selected date is outside the Month grid, the Agenda panel and Bottom sheet say it is not in view and offer to go to its month.
- Clicking a calendar in the sidebar toggles it in or out of the Calendar filter; no modifier key is needed.
- An empty Calendar filter means no filtering: no event is a Dimmed event.
- The Calendar filter does not affect the per-calendar event counts shown in the sidebar.
- On the Day page the Calendar filter only produces Dimmed events on the events board; the events count, Calendar mix and Upcoming always count every event.
- A Week strip swipe changes the week shown, never the Viewed day; only picking a day (a cell, the mini-calendar, the arrow keys or Today) changes the Viewed day.
