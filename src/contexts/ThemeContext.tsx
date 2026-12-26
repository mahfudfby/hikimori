// src/contexts/ThemeContext.tsx
// Context global untuk toggle tema: terang ('light') & gelap ('dark').
// Menyetel atribut data-theme di <html>, semua warna situs (CSS variables
// di index.css) otomatis mengikuti lewat selector [data-theme="..."].
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';

export type Mode = 'light' | 'dark';

interface ThemeContextValue {
  mode: Mode;
  setMode: (m: Mode) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const apply = (m: Mode) => {
  document.documentElement.setAttribute('data-theme', m);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', m === 'dark' ? '#0E0F14' : '#EEECE6');
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Situs selalu dibuka dalam mode terang; pilihan gelap berlaku sampai halaman dimuat ulang.
  const [mode, setModeState] = useState<Mode>('light');
  const running = useRef<ViewTransition | null>(null);
  const target = useRef<Mode>('light'); // tujuan klik terakhir; `mode` baru berubah setelah browser memotret tampilan lama

  useEffect(() => apply(mode), [mode]);

  const setMode = useCallback((m: Mode) => {
    target.current = m;
    const swap = () => { flushSync(() => setModeState(m)); apply(m); };
    if (!document.startViewTransition || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { swap(); return; }
    // Pudar pelan antara potret tema lama dan baru; gayanya di index.css
    const root = document.documentElement;
    root.dataset.themeFx = '';
    const vt = document.startViewTransition(swap);
    running.current = vt;
    vt.ready.catch(() => {}); // dilewati browser (mis. tab tersembunyi): tema tetap berganti
    vt.finished.finally(() => { if (running.current === vt) delete root.dataset.themeFx; });
  }, []);
  const toggle = useCallback(() => setMode(target.current === 'light' ? 'dark' : 'light'), [setMode]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme() harus dipakai di dalam <ThemeProvider>');
  return ctx;
};
