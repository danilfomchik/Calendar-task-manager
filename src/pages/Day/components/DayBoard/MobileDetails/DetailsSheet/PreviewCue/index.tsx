import {motion, useTransform} from 'motion/react';

import ArrowTop from '@/components/ui/icons/ArrowTop';

import {TPreviewCueProps} from './types';

// The grown peek's foot: the preview fades out over an "All details" tag, so it reads as a preview of the sheet rather
// than a half-open scroller. It follows how far open the sheet is, fading out in the first stretch of any opening (a
// tap, a drag, a scroll) and back as the sheet settles closed; under reduced motion the sheet snaps, so the cue just
// appears and goes. Decorative: the overlay above it takes the pointer, the handle and chips are the keyboard way in.
const PreviewCue = ({progress, top, height}: TPreviewCueProps) => {
  const opacity = useTransform(progress, [0, 0.15], [1, 0]);

  return (
    <motion.div
      aria-hidden
      style={{top, height, opacity}}
      className="pointer-events-none absolute inset-x-0 z-1 flex flex-col justify-end overflow-hidden">
      {/* the preview fades out above the tag and ends on a solid band of the sheet's colour, so no line of the block
          shows round or behind the tag (it used to sit over the half-faded text). The band is 44px, inside the 48px
          the peek must grow by at least (PEEK_GROW_THRESHOLD), so the tag is never cut */}
      <div className="h-16 shrink-0 bg-linear-to-b from-transparent to-surface-raised" />
      <div className="flex shrink-0 justify-center bg-surface-raised pt-1 pb-3">
        <span className="flex items-center gap-1.5 border border-line-strong bg-surface-overlay px-3 py-1.5 text-caption text-text-muted">
          <ArrowTop size="size-3" />
          All details
        </span>
      </div>
    </motion.div>
  );
};

export default PreviewCue;
