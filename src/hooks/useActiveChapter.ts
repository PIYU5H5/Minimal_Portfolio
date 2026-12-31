import { useEffect, useState } from 'react';
import type { Chapter } from '../types/portfolio';

export function useActiveChapter(chapters: Chapter[]) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? 'cover');

  useEffect(() => {
    const elements = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const visibilityMap = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibilityMap.set(entry.target.id, entry.intersectionRatio);
        }

        let bestId = '';
        let bestScore = -1;
        for (const ch of chapters) {
          const score = visibilityMap.get(ch.id) ?? 0;
          if (score > bestScore) {
            bestScore = score;
            bestId = ch.id;
          }
        }

        if (bestId && bestScore > 0) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: '-28% 0px -42% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  return activeId;
}
