import { useCallback, useEffect, useState } from 'react';

export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';
const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#F7F4EE',
  dark: '#211E1B',
};

function getSystemScheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredOverride(): ResolvedTheme | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function getMetaContent(): string {
  if (typeof document === 'undefined') return 'light dark';
  return document.querySelector('meta[name="color-scheme"]')?.getAttribute('content') ?? 'light dark';
}

function resolveCurrentTheme(): ResolvedTheme {
  const override = getStoredOverride();
  if (override) return override;
  const meta = getMetaContent();
  if (meta === 'light' || meta === 'dark') return meta;
  return getSystemScheme();
}

function syncDocumentMeta(override: ResolvedTheme | null, resolved: ResolvedTheme) {
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) {
    metaScheme.setAttribute('content', override ?? 'light dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', THEME_COLORS[resolved]);
  }
}

export function useTheme() {
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveCurrentTheme());

  useEffect(() => {
    const override = getStoredOverride();
    const initial = override ?? getSystemScheme();
    setResolvedTheme(initial);
    syncDocumentMeta(override, initial);

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      const currentOverride = getStoredOverride();
      // Keep an explicit pinned override even if the OS later matches it.
      const next = currentOverride ?? (mq.matches ? 'dark' : 'light');
      setResolvedTheme(next);
      syncDocumentMeta(currentOverride, next);
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const nextOverride = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
      const next = nextOverride ?? getSystemScheme();
      setResolvedTheme(next);
      syncDocumentMeta(nextOverride, next);
    };

    mq.addEventListener('change', onSystemChange);
    window.addEventListener('storage', onStorage);
    return () => {
      mq.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const current = resolveCurrentTheme();
    const target: ResolvedTheme = current === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    try {
      if (target === system) {
        // Reverting to OS default — remove stored override so site tracks OS again.
        localStorage.removeItem(STORAGE_KEY);
        syncDocumentMeta(null, target);
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        syncDocumentMeta(target, target);
      }
    } catch {
      syncDocumentMeta(target, target);
    }

    setResolvedTheme(target);
  }, []);

  return {
    theme: resolvedTheme,
    isDark: resolvedTheme === 'dark',
    toggleTheme,
  };
}
