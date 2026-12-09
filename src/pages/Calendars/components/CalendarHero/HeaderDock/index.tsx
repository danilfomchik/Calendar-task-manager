import {AnimatePresence, motion} from 'motion/react';
import {createPortal} from 'react-dom';

import {calendarColorStyle} from '@/services/styles';

import {THeaderDockProps} from './types';

const EASE_OUT = [0.25, 1, 0.5, 1] as const;

// Below lg, the picked calendar's colour and name in the middle of the page's sticky header once the hero's name has
// scrolled under it, the large-title collapse of a native app: the header keeps Back, and the page still says whose
// month the grid shows. It rises in from just below its place and fades; under reduced motion only the fade stays
// (global MotionConfig). On phones Back drops its month label while it shows (`data-header-dock`, CalendarsHeader),
// so the name has room beside ‹ Today ›. Decorative for screen readers, which read the hero's heading in its place.
const HeaderDock = ({name, color, isVisible, host}: THeaderDockProps) => {
  if (!host) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.p
          key="header-dock"
          aria-hidden
          data-header-dock
          initial={{opacity: 0, y: 6}}
          animate={{opacity: 1, y: 0, transition: {duration: 0.2, ease: EASE_OUT}}}
          exit={{opacity: 0, y: 6, transition: {duration: 0.12}}}
          className="flex min-w-0 items-center gap-2 text-h6 text-text">
          <span style={calendarColorStyle(color)} className="size-3 shrink-0 bg-(--calendar-color)" />
          <span title={name} className="truncate">
            {name}
          </span>
        </motion.p>
      )}
    </AnimatePresence>,
    host,
  );
};

export default HeaderDock;
