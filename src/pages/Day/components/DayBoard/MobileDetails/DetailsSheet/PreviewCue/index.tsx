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
      className="pointer-events-none absolute inset-x-0 z-1 flex items-end justify-center">
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent via-surface-base/85 to-surface-base" />
      <span className="relative mb-3 flex items-center gap-1.5 border border-line-strong bg-surface-overlay px-3 py-1.5 text-caption text-text-muted">
        <ArrowTop size="size-3" />
        All details
      </span>
    </motion.div>
  );
};

export default PreviewCue;
