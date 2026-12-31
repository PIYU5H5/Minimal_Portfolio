import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { SPRINGS } from '../lib/motion';
import type { IdentityFacet, SketchbookCard } from '../types/portfolio';

export const BlurText = memo(function BlurText({
  text,
  className = '',
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(7px)', y: 10 }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ ...SPRINGS.gentle, delay: delay + idx * 0.04 }}
          className="inline-block mr-[0.26em] will-change-[transform,opacity]"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
});

export const RotatingText = memo(function RotatingText({
  facet,
  facets,
  onClick,
}: {
  facet: IdentityFacet;
  facets: IdentityFacet[];
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      animate={{ backgroundColor: facet.softBg, color: facet.color }}
      transition={SPRINGS.bouncy}
      className="relative inline-grid place-items-center max-w-full overflow-hidden rounded-2xl px-2.5 sm:px-3.5 py-0.5 align-baseline cursor-pointer font-serif italic font-normal whitespace-nowrap text-[0.94em] sm:text-[1em]"
    >
      {/* Invisible sizer stack locks width & height to the largest facet label so the headline never reflows */}
      {facets.map((item) => (
        <span
          key={`sizer-${item.id}`}
          aria-hidden="true"
          className="col-start-1 row-start-1 invisible pointer-events-none select-none whitespace-nowrap"
        >
          {item.label}
        </span>
      ))}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={facet.id}
          initial={{ y: 18, opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -18, opacity: 0, filter: 'blur(4px)' }}
          transition={SPRINGS.bouncy}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {facet.label}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
});

export const Magnet = memo(function Magnet({
  children,
  strength = 0.22,
  className = '',
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRINGS.magnetic);
  const springY = useSpring(y, SPRINGS.magnetic);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
});

export const SpotlightTiltedCard = memo(function SpotlightTiltedCard({
  children,
  onClick,
  className = '',
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  className?: string;
  label?: string;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const rotateX = useSpring(rotateXRaw, SPRINGS.gentle);
  const rotateY = useSpring(rotateYRaw, SPRINGS.gentle);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseX.set(px);
    mouseY.set(py);
    rotateXRaw.set((py / rect.height - 0.5) * -5.5);
    rotateYRaw.set((px / rect.width - 0.5) * 5.5);
  };

  const handleLeave = () => {
    rotateXRaw.set(0);
    rotateYRaw.set(0);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, rgba(228, 174, 107, 0.22), transparent 72%)`;

  return (
    <motion.button
      ref={cardRef}
      type="button"
      aria-label={label}
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      whileHover={{ y: -4 }}
      transition={SPRINGS.gentle}
      className={`surface-calm relative text-left w-full group rounded-[26px] border overflow-hidden cursor-pointer hover:shadow-[0_24px_54px_rgba(12,10,8,0.14)] ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />
      {children}
    </motion.button>
  );
});

export const CountUp = memo(function CountUp({
  target,
  prefix = '',
  suffix = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const mv = useMotionValue(0);
  const springVal = useSpring(mv, { stiffness: 65, damping: 19, mass: 1 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView) mv.set(target);
  }, [inView, mv, target]);

  useEffect(() => {
    return springVal.on('change', (latest) => setDisplay(Math.round(latest)));
  }, [springVal]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
});

export const BounceCards = memo(function BounceCards({ cards }: { cards: SketchbookCard[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsCompact(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <div className="surface-calm rounded-[28px] border p-5 sm:p-6 flex flex-col justify-between h-full overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
          Bounce Sketchbook
        </span>
        <span className="text-[11px] text-[var(--muted)]">Tap any card</span>
      </div>

      <div className="relative h-56 sm:h-64 flex items-center justify-center">
        {cards.map((card, idx) => {
          const isFront = idx === activeIdx;
          const offset = idx - activeIdx;
          const step = isCompact ? 12 : 28;
          const spread = hoveredIdx !== null && !isCompact ? (idx - hoveredIdx) * 14 : 0;
          const xPos = offset * step + spread;
          const rotateDeg = offset * (isCompact ? 4.2 : 6.5);

          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              onMouseEnter={() => {
                if (!isCompact) setHoveredIdx(idx);
              }}
              onMouseLeave={() => setHoveredIdx(null)}
              aria-pressed={isFront}
              animate={{
                x: xPos,
                y: isFront ? -6 : Math.abs(offset) * 7,
                rotate: isFront ? 0 : rotateDeg,
                scale: isFront ? 1 : 0.93 - Math.abs(offset) * 0.03,
                zIndex: isFront ? 30 : 20 - Math.abs(offset),
              }}
              whileHover={isCompact ? undefined : { y: isFront ? -10 : -4 }}
              transition={SPRINGS.bouncy}
              className="absolute w-[min(14.5rem,70vw)] sm:w-64 p-4 sm:p-5 rounded-2xl bg-[var(--bg)] border border-[var(--border-strong)] shadow-[0_14px_30px_rgba(12,10,8,0.16)] text-left cursor-pointer"
            >
              <span
                style={{ color: card.accent }}
                className="font-mono text-[10px] uppercase tracking-wider font-medium"
              >
                {card.tag}
              </span>
              <h4 className="text-base font-medium text-[var(--ink)] mt-1 mb-2">{card.title}</h4>
              <p className="text-xs text-[var(--muted)] leading-relaxed">{card.body}</p>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5">
        {cards.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={`Select ${c.title}`}
            aria-pressed={idx === activeIdx}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              idx === activeIdx ? 'w-6 bg-[var(--amber)]' : 'w-1.5 bg-[var(--border-strong)]'
            }`}
          />
        ))}
      </div>
    </div>
  );
});
