# Handoff: three variants of the Day page's Details sheet (phones)

For a separate prototype session. Use the `mattpocock-skills:prototype` skill for the throwaway scaffolding and
`impeccable` (its generate/craft flow) for the visual design of each variant. Read `GLOSSARY.md` (Day board, Details
drawer, Upcoming, Free day) and `docs/design/day-redesign.md` § Details sheet first.

## Goal

Improve the phone **Details sheet** (the drawer's four blocks — Weather, Coming up, About this day, Day note — as a
Bottom sheet). Build three variants side by side in the real Day page, the user picks one, the other two and the
switch are deleted.

## Already settled (do not reopen)

- **Where**: in the real Day page, behind a throwaway `?sheet=a|b|c` query switch (no switch = current sheet), with
  live data, Quick add and the keyboard. Not standalone HTML.
- **Content**: same four blocks, same block content (`useDetailItems`, `SheetBlock`). Only the sheet's shape changes:
  collapsed strip, short-day preview and open state.
- **Each variant designs three states**: collapsed (minimum peek), **grown peek** (short-day preview, see below) and
  open.
- **The three directions**:
  - **A — one reading at a time**: the collapsed strip shows a single block's reading, large and legible, swiped or
    tapped through (Weather → Next → About → Note), instead of four cramped cells.
  - **B — lead block + chips**: the most useful block for the day (the Next event / Coming up, or Weather when nothing
    is coming) gets the strip's room; the others are compact icon chips beside it.
  - **C — two-row peek with tabs**: a taller peek (two rows); open, the sheet is segmented (tabs, one block at a time)
    rather than one scrolling stack. Its grown peek shows the active tab's content.

## Structure the variants sit on (already built on `feat/day-details-drawer`)

- Phones: the Day page is Masthead → one scroller holding only the board → Quick add, a non-scrolling bar at the foot.
  The Details sheet's layer covers the scroller's area (`absolute inset-0` of the area above Quick add) and the
  collapsed strip sits in a reserved band right above Quick add, so neither scrolls with the board.
- **Grown peek**: on a short day the collapsed sheet rises to meet the events board, previewing the top of its blocks
  instead of empty space. It only grows when the room left is at least ~48px more than the minimum peek; it animates
  (snaps under reduced motion) as the board grows or shrinks. While collapsed the blocks are inert; tapping the
  preview opens the sheet at the block tapped, dragging it drags the sheet. See `MobileDetails/useGrownPeek.ts` and
  `DetailsSheet`.
- Keep: Quick add usable under the open sheet (`isDialog={false}`), focus return to the opener, the page scroller
  locked while open, 44px targets, reduced-motion behaviour, `guardClick` on anything inside the drag area.

## Current pain points to improve

- The collapsed ticker splits 390px into four cells (Weather / Next / About / Note), each a caption over a truncated
  value: cramped, and readings like "Plain day" or "Empty" say little.
- Open, the sheet is a plain stack of the drawer's blocks with the ticker as a jump bar.

## Done when

The user has tried all three on a phone-sized viewport (short day, long day, free day, AI off, Weather out of range),
picked one, and the losing variants and `?sheet=` switch are removed; `day-redesign.md` § Details sheet and the
glossary describe the winner.
