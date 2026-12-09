import {AnimatePresence, Variants, motion} from 'motion/react';
import {createPortal} from 'react-dom';

import DeleteIcon from '@/components/ui/icons/DeleteIcon';
import {useCalendarsMonth} from '@/pages/Calendars/CalendarsMonthContext';
import {HAIRLINE_CONTROL_CLASS, calendarColorStyle} from '@/services/styles';
import {cx} from '@/services/utils';

import {TCompactBarProps} from './types';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

// The bar drops in from the top edge while its four parts (the colour, the name, Customise, Delete) slide in one after
// another; leaving, it lifts out faster. Under reduced motion MotionConfig drops the movement and keeps the fade.
const BAR_VARIANTS: Variants = {
  hidden: {opacity: 0, y: -28},
  show: {opacity: 1, y: 0, transition: {duration: 0.3, ease: EASE_OUT, when: 'beforeChildren', staggerChildren: 0.03}},
  exit: {opacity: 0, y: -20, transition: {duration: 0.16, ease: [0.5, 0, 0.75, 0]}},
};

const PART_VARIANTS: Variants = {
  hidden: {opacity: 0, x: -10},
  show: {opacity: 1, x: 0, transition: {duration: 0.28, ease: EASE_OUT}},
};

// The hero collapsed to one row across the full width of the page, pinned to its top once the hero has scrolled away:
// the calendar's colour and name, its events in the shown month, "Customise" (back up to the hero, where renaming and
// every colour are) and Delete. It has no colours of its own: the one palette, in the hero, is a click away. It is
// drawn into a zero-height sticky strip owned by the page, so showing and hiding it never moves the content. It is
// mounted only while showing, so while hidden it can't be focused or read.
const CompactBar = ({calendar, color, monthCount, isVisible, host, onDelete, onCustomise}: TCompactBarProps) => {
  const {shortLabel} = useCalendarsMonth();

  if (!host) return null;

  return createPortal(
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="compact-bar"
          variants={BAR_VARIANTS}
          initial="hidden"
          animate="show"
          exit="exit"
          className="absolute inset-x-0 top-0 flex h-16 items-center gap-3 border-b border-line bg-surface-base px-3 md:px-6">
          <motion.span
            aria-hidden
            variants={PART_VARIANTS}
            style={calendarColorStyle(color)}
            className="size-8 shrink-0 bg-(--calendar-color)"
          />
          <motion.div variants={PART_VARIANTS} className="min-w-0">
            <p title={calendar.name} className="truncate text-h5 text-text">
              {calendar.name}
            </p>
            <p className="text-caption text-text-muted tabular-nums">
              <span className="text-text">{monthCount}</span> in {shortLabel}
            </p>
          </motion.div>

          <motion.button
            type="button"
            variants={PART_VARIANTS}
            onClick={onCustomise}
            className={cx(HAIRLINE_CONTROL_CLASS, 'ml-auto')}>
            Customise
          </motion.button>
          <motion.button
            type="button"
            variants={PART_VARIANTS}
            aria-label={`Delete ${calendar.name}`}
            onClick={onDelete}
            className={cx(HAIRLINE_CONTROL_CLASS, 'hover:border-danger/40 hover:text-danger')}>
            <DeleteIcon size="size-4" aria-hidden />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>,
    host,
  );
};

export default CompactBar;
