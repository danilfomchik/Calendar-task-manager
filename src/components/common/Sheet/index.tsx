import {
  AnimationPlaybackControls,
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';

import {inertProps} from '@/services/dom';
import {cx} from '@/services/utils';

import {SHEET_DEFAULT_TOP_GAP} from './constants';
import {TSheetApi, TSheetProps} from './types';

const FLICK_VELOCITY = 250;
// a click right after a drag is the tail of that same gesture, not a tap
const CLICK_AFTER_DRAG_WINDOW_MS = 150;
const SPRING = {type: 'spring', stiffness: 500, damping: 42, mass: 0.8} as const;
// a closed sheet following its new peek (ease-out-quart)
const PEEK_TWEEN = {duration: 0.22, ease: [0.25, 1, 0.5, 1]} as const;

// Mobile bottom sheet: a layer filling its positioned ancestor with a sheet that slides between open (flush to the
// top gap) and closed (`peek` px visible, or hidden). Dragging follows the finger and settles by flick or by half
// way, with a spring. Controlled by `isOpen`; the content is a render prop so it can lay out its own handle/header.
const Sheet = ({
  id,
  label,
  isOpen,
  onOpenChange,
  peek = 0,
  isPeekAnimated = false,
  modal = false,
  isDialog = true,
  topGap = SHEET_DEFAULT_TOP_GAP,
  isEscapeDisabled = false,
  dragControls: externalDragControls,
  layerClassName,
  className,
  children,
}: TSheetProps) => {
  const shouldReduceMotion = useReducedMotion();
  const ownDragControls = useDragControls();
  const dragControls = externalDragControls ?? ownDragControls;

  const layerRef = useRef<HTMLDivElement>(null);
  const [layerHeight, setLayerHeight] = useState(0);
  const y = useMotionValue(0);
  // mirrors `collapsedY` as a motion value so values derived from `y` never hold a stale range
  const collapsedYValue = useMotionValue(0);
  // the state the sheet has been sent to, so a prop change that only echoes our own settle doesn't re-animate
  const settledRef = useRef(isOpen);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const lastDragEndRef = useRef(0);
  // the layer height the sheet was last placed for, to tell a peek change from a resize
  const placedLayerHeightRef = useRef(0);

  useLayoutEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const measure = () => setLayerHeight(el.clientHeight);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const maxSheetHeight = Math.max(layerHeight - topGap, peek + 40);
  const hasLayer = layerHeight > 0;

  const collapsedY = maxSheetHeight - peek;

  const animateTo = useCallback(
    (open: boolean) => {
      animationRef.current?.stop();
      animationRef.current = animate(y, open ? 0 : collapsedY, shouldReduceMotion ? {duration: 0} : SPRING);
    },
    [collapsedY, shouldReduceMotion, y],
  );

  // place without animating on first measure / resize; before paint, so a closed sheet never flashes open. An open
  // sheet is left alone (it is at 0 or springing there), so content that grows while it opens doesn't cut the spring.
  // With `isPeekAnimated` a new peek on an unchanged layer slides instead
  useLayoutEffect(() => {
    collapsedYValue.set(collapsedY);
    // the first placement (before and as the layer is measured) is a resize too: it never tweens
    const isResize = placedLayerHeightRef.current !== layerHeight || placedLayerHeightRef.current === 0;
    placedLayerHeightRef.current = layerHeight;
    if (settledRef.current) return;

    animationRef.current?.stop();
    if (isPeekAnimated && !isResize && !shouldReduceMotion) {
      animationRef.current = animate(y, collapsedY, PEEK_TWEEN);
      return;
    }
    y.set(collapsedY);
  }, [collapsedY, collapsedYValue, y, layerHeight, isPeekAnimated, shouldReduceMotion]);

  // opened or closed from outside (a trigger button, a route change)
  useEffect(() => {
    if (isOpen === settledRef.current) return;

    settledRef.current = isOpen;
    animateTo(isOpen);
  }, [isOpen, animateTo]);

  const settle = useCallback(
    (open: boolean) => {
      settledRef.current = open;
      animateTo(open);
      onOpenChange(open);
    },
    [animateTo, onOpenChange],
  );

  useEffect(() => {
    if (!modal || !isOpen || isEscapeDisabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') settle(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal, isOpen, isEscapeDisabled, settle]);

  // How far open the sheet is, 0 at its peek to 1 open, following the slide and the finger. The backdrop fades with it,
  // and content can tie its own fades to it (`progress` in the api)
  const backdropOpacity = useTransform([y, collapsedYValue], ([latestY, latestCollapsedY]: number[]) =>
    latestCollapsedY > 0 ? Math.min(1, Math.max(0, 1 - latestY / latestCollapsedY)) : 0,
  );

  const api: TSheetApi = {
    isOpen,
    progress: backdropOpacity,
    toggle: () => settle(!isOpen),
    close: () => settle(false),
    startDrag: e => dragControls.start(e),
    guardClick: handler => () => {
      if (performance.now() - lastDragEndRef.current < CLICK_AFTER_DRAG_WINDOW_MS) return;

      handler();
    },
  };

  // `overflow-clip`, not `hidden`: a hidden layer is still scrollable by script, so focusing a field in the sheet
  // (or the keyboard opening) could scroll it and leave the sheet shifted
  return (
    <div ref={layerRef} className={cx('pointer-events-none absolute inset-0 overflow-clip', layerClassName)}>
      {hasLayer && (
        <>
          {modal && (
            <motion.div
              aria-hidden
              onClick={() => settle(false)}
              style={{opacity: backdropOpacity}}
              className={cx('absolute inset-0 bg-surface-sunken/80', {'pointer-events-auto': isOpen})}
            />
          )}

          <motion.section
            id={id}
            // a collapsed peeking sheet is part of the page, not a dialog
            role={modal && isDialog && isOpen ? 'dialog' : undefined}
            aria-label={label}
            {...inertProps(modal && !isOpen && peek === 0)}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            dragElastic={0.05}
            dragConstraints={{top: 0, bottom: collapsedY}}
            onDragEnd={(_, info) => {
              lastDragEndRef.current = performance.now();

              if (info.velocity.y < -FLICK_VELOCITY) settle(true);
              else if (info.velocity.y > FLICK_VELOCITY) settle(false);
              else settle(y.get() < collapsedY / 2);
            }}
            style={{y, height: maxSheetHeight}}
            className={cx(
              'pointer-events-auto absolute inset-x-0 bottom-0 flex flex-col border-t border-line-strong',
              className,
            )}>
            {children(api)}
          </motion.section>
        </>
      )}
    </div>
  );
};

export default Sheet;
