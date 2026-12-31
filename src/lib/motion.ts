import type { Transition } from 'framer-motion';

export const SPRINGS = {
  gentle: { type: 'spring', stiffness: 120, damping: 20, mass: 0.9 },
  snappy: { type: 'spring', stiffness: 360, damping: 28, mass: 0.7 },
  bouncy: { type: 'spring', stiffness: 280, damping: 16, mass: 0.8 },
  silk: { type: 'spring', stiffness: 90, damping: 22, mass: 1.1 },
  magnetic: { type: 'spring', stiffness: 260, damping: 18, mass: 0.5 },
  modal: { type: 'spring', stiffness: 320, damping: 30, mass: 0.85 },
} satisfies Record<string, Transition>;

export const EASE_SILK = [0.22, 1, 0.36, 1] as const;
