import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';

export function useLenisScroll(paused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.15,
      autoRaf: true,
      prevent: (node) => Boolean(node.closest('dialog, [data-lenis-prevent]')),
    });

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (paused) lenis.stop();
    else lenis.start();
  }, [paused]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        offset: -12,
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
      return;
    }

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return { scrollToSection };
}
