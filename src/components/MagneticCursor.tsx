import { memo, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const INTERACTIVE_SELECTOR = 'button:not(:disabled), a[href], [role="tab"], [role="button"]';

const POS_SPRING = { stiffness: 560, damping: 38, mass: 0.4 };
const SIZE_SPRING = { stiffness: 560, damping: 38, mass: 0.4 };

function MagneticCursorInner({ isDark = false }: { isDark?: boolean }) {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const width = useMotionValue(10);
  const height = useMotionValue(10);
  const radius = useMotionValue(999);
  const opacity = useMotionValue(0);
  const bgOpacity = useMotionValue(1);
  const borderOpacity = useMotionValue(0);
  const scale = useMotionValue(1);

  const sx = useSpring(x, POS_SPRING);
  const sy = useSpring(y, POS_SPRING);
  const sw = useSpring(width, SIZE_SPRING);
  const sh = useSpring(height, SIZE_SPRING);
  const sr = useSpring(radius, SIZE_SPRING);
  const sOpacity = useSpring(opacity, { stiffness: 280, damping: 28 });
  const sBgOpacity = useSpring(bgOpacity, { stiffness: 300, damping: 28 });
  const sBorderOpacity = useSpring(borderOpacity, { stiffness: 300, damping: 28 });
  const sScale = useSpring(scale, { stiffness: 460, damping: 26 });

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const activeElRef = useRef<HTMLElement | null>(null);
  const isPressedRef = useRef(false);
  const isTextInputRef = useRef(false);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || prefersReduced) return;

    const root = document.documentElement;
    const cursorEl = cursorRef.current;
    root.classList.add('has-custom-cursor');

    const supportsPopover =
      Boolean(cursorEl) &&
      typeof HTMLElement !== 'undefined' &&
      'showPopover' in HTMLElement.prototype;

    // Promote cursor into the browser top layer so it renders above native <dialog> modals
    const promoteToTopLayer = () => {
      if (!supportsPopover || !cursorEl) return;
      try {
        if (cursorEl.matches(':popover-open')) {
          cursorEl.hidePopover();
        }
        cursorEl.showPopover();
        root.classList.add('cursor-top-layer');
      } catch {
        root.classList.remove('cursor-top-layer');
      }
    };

    promoteToTopLayer();

    // Re-promote after any <dialog> opens so top-layer LIFO order keeps cursor on top
    const dialogObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (
          mutation.type === 'attributes' &&
          mutation.attributeName === 'open' &&
          mutation.target instanceof HTMLDialogElement &&
          mutation.target.open
        ) {
          promoteToTopLayer();
          break;
        }
      }
    });

    dialogObserver.observe(root, {
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    });

    const clearActiveTarget = () => {
      if (activeElRef.current) {
        activeElRef.current.removeAttribute('data-cursor-magnet');
        activeElRef.current = null;
      }
    };

    const getActiveModal = (): Element | null => {
      const openDialogs = document.querySelectorAll<HTMLDialogElement>('dialog[open]');
      if (openDialogs.length > 0) return openDialogs[openDialogs.length - 1];
      const ariaModals = document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]');
      if (ariaModals.length > 0) return ariaModals[ariaModals.length - 1];
      return null;
    };

    const findNearTarget = (px: number, py: number, rawTarget: EventTarget | null): HTMLElement | null => {
      const activeModal = getActiveModal();
      const scopeRoot: ParentNode = activeModal ?? document;

      // 1. Direct hover always wins (scoped to active modal when one is open)
      if (rawTarget instanceof Element) {
        const direct = rawTarget.closest<HTMLElement>(INTERACTIVE_SELECTOR);
        if (direct && (!activeModal || activeModal.contains(direct))) return direct;
      }

      // 2. Proximity magnetic pull (tight inside modals so adjacent pills never fight)
      const pad = activeModal ? 4 : 20;
      const candidates = scopeRoot.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR);
      let closest: HTMLElement | null = null;
      let bestDist = pad;

      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        const rect = el.getBoundingClientRect();
        // Ignore hidden, offscreen, or huge full-section containers
        if (
          rect.width < 16 ||
          rect.height < 16 ||
          rect.width > 340 ||
          rect.height > 96 ||
          rect.bottom < 0 ||
          rect.top > window.innerHeight
        ) {
          continue;
        }
        const dx = Math.max(rect.left - px, 0, px - rect.right);
        const dy = Math.max(rect.top - py, 0, py - rect.bottom);
        const dist = Math.hypot(dx, dy);
        if (dist <= bestDist) {
          // Skip buttons occluded by overlays/curtains/sticky headers
          const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          if (!hit || !el.contains(hit)) {
            continue;
          }
          bestDist = dist;
          closest = el;
        }
      }

      return closest;
    };

    const snapToElement = (el: HTMLElement, px: number, py: number) => {
      const rect = el.getBoundingClientRect();
      // For large card buttons (project cards), float as a soft dot instead of covering the entire card
      const isLargeCard = rect.width > 340 || rect.height > 110;
      if (isLargeCard) {
        clearActiveTarget();
        x.set(px);
        y.set(py);
        width.set(16);
        height.set(16);
        radius.set(999);
        bgOpacity.set(0.32);
        borderOpacity.set(0.75);
        return;
      }

      if (activeElRef.current !== el) {
        clearActiveTarget();
        activeElRef.current = el;
        el.setAttribute('data-cursor-magnet', 'true');
      }

      const computed = window.getComputedStyle(el);
      const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 12;
      const clampedRadius = Math.min(parsedRadius, Math.min(rect.width, rect.height) / 2);

      // Center exactly over the button so borders stay pixel-aligned
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      x.set(cx);
      y.set(cy);
      width.set(rect.width);
      height.set(rect.height);
      radius.set(clampedRadius);
      bgOpacity.set(isDarkRef.current ? 0.18 : 0.14);
      borderOpacity.set(isDarkRef.current ? 0.72 : 0.52);
    };

    const snapFree = (px: number, py: number) => {
      clearActiveTarget();
      x.set(px);
      y.set(py);
      width.set(10);
      height.set(10);
      radius.set(999);
      bgOpacity.set(1);
      borderOpacity.set(0);
    };

    let lastX = -100;
    let lastY = -100;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;

      if (activeElRef.current && !activeElRef.current.isConnected) {
        clearActiveTarget();
      }

      // Yield cleanly to native I-beam cursor inside text fields & pond canvas
      const targetEl = e.target instanceof Element ? e.target : null;
      const isTextField = Boolean(
        targetEl?.closest('input:not([type="range"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]')
      );
      isTextInputRef.current = isTextField;

      if (isTextField) {
        clearActiveTarget();
        opacity.set(0);
        return;
      }

      opacity.set(1);

      const near = findNearTarget(lastX, lastY, e.target);
      if (near) {
        snapToElement(near, lastX, lastY);
      } else {
        snapFree(lastX, lastY);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isPressedRef.current = true;
      scale.set(0.86);
    };

    const onPointerUp = () => {
      isPressedRef.current = false;
      scale.set(1);
    };

    const onPointerLeave = () => {
      clearActiveTarget();
      opacity.set(0);
    };

    const onScroll = () => {
      if (!activeElRef.current) return;
      const rect = activeElRef.current.getBoundingClientRect();
      const stillNear =
        lastX >= rect.left - 24 &&
        lastX <= rect.right + 24 &&
        lastY >= rect.top - 24 &&
        lastY <= rect.bottom + 24;
      if (stillNear && !isTextInputRef.current) {
        snapToElement(activeElRef.current, lastX, lastY);
      } else {
        snapFree(lastX, lastY);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    return () => {
      dialogObserver.disconnect();
      root.classList.remove('has-custom-cursor', 'cursor-top-layer');
      if (supportsPopover && cursorEl) {
        try {
          if (cursorEl.matches(':popover-open')) {
            cursorEl.hidePopover();
          }
        } catch {
          // Ignore if already detached
        }
      }
      clearActiveTarget();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [x, y, width, height, radius, opacity, bgOpacity, borderOpacity, scale]);

  // Distinct warm terracotta highlight in Day mode, soft lantern amber in Dusk mode
  const fillColor = isDark ? '228, 174, 107' : '193, 106, 71';
  const ringColor = isDark ? '240, 198, 140' : '193, 106, 71';

  return (
    <motion.div
      ref={cursorRef}
      aria-hidden="true"
      {...({ popover: 'manual' } as Record<string, string>)}
      style={{
        left: sx,
        top: sy,
        width: sw,
        height: sh,
        borderRadius: sr,
        opacity: sOpacity,
        scale: sScale,
        x: '-50%',
        y: '-50%',
        pointerEvents: 'none',
      }}
      className="magnetic-cursor-layer pointer-events-none will-change-[left,top,width,height,transform]"
    >
      <motion.div
        style={{
          opacity: sBgOpacity,
          backgroundColor: `rgb(${fillColor})`,
          borderRadius: 'inherit',
        }}
        className="w-full h-full"
      />
      <motion.div
        style={{
          opacity: sBorderOpacity,
          borderColor: `rgb(${ringColor})`,
          borderRadius: 'inherit',
        }}
        className="absolute inset-0 border"
      />
    </motion.div>
  );
}

export const MagneticCursor = memo(MagneticCursorInner);
