// The Day board's layout: its container, the column of Quick add over the events board, and the grid beside the
// Details drawer (open or shut). Shared by the Day board and the Day page skeleton in the layout, which must sit where
// the live page puts every box. Kept outside the Day page so the skeleton (outside the lazy Day chunk) does not reach
// into page internals.

// the Day board's page container: from md at least the scroller's height; on phones only its content's, which the
// Details sheet measures to grow into the room left below it
export const DAY_BOARD_CONTAINER_CLASS =
  'mx-auto flex md:min-h-full w-full max-w-384 flex-col px-3 pt-5 pb-0 md:px-8 md:pt-8 md:pb-10 xl:px-12';

// the column of Quick add over the events board: at most 48rem wide from lg; below md its children join the page flow
export const DAY_BOARD_MAIN_CLASS = 'flex min-w-0 flex-col gap-4 max-md:contents lg:max-w-3xl';

// that column with the drawer shut: centred in the room, keeping at least 6rem clear on its right (where the Hide
// details bar was); on a narrow room the left margin gives way first, so the column keeps its width
export const DAY_BOARD_MAIN_SHUT_CLASS = 'lg:mr-[max(6rem,(100%-48rem)/2)] lg:ml-[max(0rem,(100%-48rem)/2)]';

// the grid tracks and gaps with the Details drawer open
export const DRAWER_OPEN_GRID_CLASS =
  'lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-x-12 2xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]';

// the grid tracks and gap with the drawer shut to its 2.5rem rail (both tracks minmax(), as when open, so they animate)
export const DRAWER_SHUT_GRID_CLASS = 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5rem)] lg:gap-x-4';

// the open drawer's compact Hide details bar frame, at the drawer's top right
export const HIDE_DETAILS_BAR_FRAME_CLASS = 'ml-auto h-8 items-center gap-1.5 border border-line-strong px-2';
