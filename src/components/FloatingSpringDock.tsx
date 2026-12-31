import { memo, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { EASE_SILK, SPRINGS } from '../lib/motion';
import type { Chapter } from '../types/portfolio';

function DockItem({
  chapter,
  active,
  mouseX,
  onSelect,
}: {
  chapter: Chapter;
  active: boolean;
  mouseX: MotionValue<number>;
  onSelect: (id: string) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });
  const scaleRaw = useTransform(distance, [-110, 0, 110], [1, 1.16, 1]);
  const scale = useSpring(scaleRaw, SPRINGS.magnetic);

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => onSelect(chapter.id)}
      aria-current={active ? 'location' : undefined}
      style={{ scale }}
      className={`relative px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
        active ? 'text-[var(--btn-ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
      }`}
    >
      {active && (
        <motion.span
          layoutId="dockActivePill"
          transition={SPRINGS.snappy}
          className="absolute inset-0 rounded-full bg-[var(--btn-bg)] z-0"
        />
      )}
      <span className="relative z-10">{chapter.short}</span>
    </motion.button>
  );
}

function FloatingSpringDockInner({
  visible,
  chapters,
  activeChapterId,
  onSelect,
  onOpenContact,
}: {
  visible: boolean;
  chapters: Chapter[];
  activeChapterId: string;
  onSelect: (id: string) => void;
  onOpenContact: () => void;
}) {
  const mouseX = useMotionValue(Infinity);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Chapters"
          initial={{ y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 28, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_SILK }}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[65] max-w-[calc(100vw-1rem)]"
        >
          <div
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse') mouseX.set(e.clientX);
            }}
            onPointerLeave={() => mouseX.set(Infinity)}
            className="surface-calm flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1.5 rounded-full backdrop-blur-xl border overflow-x-auto no-scrollbar"
          >
            {chapters.map((ch) => (
              <DockItem
                key={ch.id}
                chapter={ch}
                active={activeChapterId === ch.id}
                mouseX={mouseX}
                onSelect={onSelect}
              />
            ))}
            <div className="w-px h-4 bg-[var(--border)] mx-1 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={onOpenContact}
              className="btn-primary hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            >
              Say hi <Sparkles className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

export const FloatingSpringDock = memo(FloatingSpringDockInner);
