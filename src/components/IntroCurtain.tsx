import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { EASE_SILK } from '../lib/motion';

type Phase = 'loading' | 'ready' | 'exiting';

interface IntroCurtainProps {
  visible: boolean;
  onEnter: () => void;
  onExited: () => void;
}

export function IntroCurtain({ visible, onEnter, onExited }: IntroCurtainProps) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const touchStartYRef = useRef<number | null>(null);
  const hasTriggeredRef = useRef(false);

  // Smoothly animate loading bar 0 -> 100% over ~1.45s using rAF
  useEffect(() => {
    if (!visible) return;
    let rafId = 0;
    const duration = 1450;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth ease-in-out curve for calm luxury feel
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setProgress(eased);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('ready');
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible]);

  const dismiss = useCallback(() => {
    if (phase !== 'ready' || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    setPhase('exiting');
    onEnter();
  }, [phase, onEnter]);

  // Listen for scroll down gesture (wheel, touch swipe, or keyboard) once ready
  useEffect(() => {
    if (!visible || phase !== 'ready') return;

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 12) {
        dismiss();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      if (touchStartYRef.current - currentY > 28) {
        dismiss();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) {
        e.preventDefault();
        dismiss();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, phase, dismiss]);

  return (
    <AnimatePresence onExitComplete={onExited}>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal={phase !== 'exiting' ? 'true' : undefined}
          aria-label="Welcome to Piyush Jadhav's portfolio"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.95, ease: EASE_SILK }}
          className="fixed inset-0 z-[150] flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--ink)] select-none px-6"
        >
          {/* Minimal centered wordmark + progress bar */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EASE_SILK }}
            className="flex flex-col items-center gap-7"
          >
            <p className="font-sans text-[clamp(2.25rem,11vw,6.2rem)] font-medium tracking-[0.22em] sm:tracking-[0.26em] text-[var(--ink)] pl-[0.22em] sm:pl-[0.26em] leading-none">
              PIYUSH
            </p>

            {/* Loading hairline bar */}
            <div
              role="progressbar"
              aria-label="Loading portfolio"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              className="relative w-44 sm:w-56 h-[1.5px] bg-[var(--border-strong)] rounded-full overflow-hidden"
            >
              <div
                style={{ transform: `scaleX(${progress})`, transformOrigin: '0% 50%' }}
                className="h-full w-full bg-[var(--amber)] rounded-full will-change-transform"
              />
            </div>

            {/* Reserve fixed height so switching from % to "Scroll down" never shifts PIYUSH */}
            <div className="h-10 flex items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {phase === 'loading' ? (
                  <motion.span
                    key="pct"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE_SILK }}
                    className="font-mono text-[11px] tracking-[0.18em] text-[var(--muted)]"
                  >
                    {String(Math.round(progress * 100)).padStart(3, '0')}%
                  </motion.span>
                ) : (
                  <motion.button
                    key="scroll-cue"
                    type="button"
                    onClick={dismiss}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE_SILK }}
                    className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink)] hover:text-[var(--amber)] transition-colors cursor-pointer py-2 px-3 rounded-full"
                  >
                    <span>Scroll down</span>
                    <motion.span
                      animate={{ y: [0, 4, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="inline-flex"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
