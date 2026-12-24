// src/hooks/useAccentFx.ts — Scroll reveal otomatis untuk kartu statis + ripple Material saat ditekan
import { useEffect } from 'react';

const reduced = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bagian halaman yang belum memakai <Reveal>. Kartu foto dikecualikan: ia elemen LCP, tidak boleh ditunda. */
const TARGETS = [
  '.page-hero > div:not(.hero-shapes)', '.dash-top > div:not(.hero-shapes)',
  '.frame > h2', '.frame > .card', '.frame > .empty', '.frame.center > *', '.frame > .seg', '.split-r > div > .seg',
  '.bento > .card:not(.photo-card)', '.bento > .doc-deck',
  '.grid-2 > .card', '.grid-3 > .card', '.grid-4 > .card',
  '.split > .card', '.split-r > .card', '.split > .stack > .card', '.split-r > .stack > .card',
  '.timeline > .tl-item', '.footer > .shell',
  '.mag-article > .crumb', '.mag-head > *', '.mag-hero', '.mag-body > *', '.mag-foot > *', '.mag-side > *',
  '.frame [role="group"]', // panel pilihan di halaman CV
].map(s => `${s}:not(.reveal):not([data-sr])`).join(',');

const STEP = 70; // jeda antar kartu yang masuk layar bersamaan (ms)

/**
 * Menandai kartu dengan data-sr="wait" lalu "in" ketika terlihat. Memakai atribut data (bukan class)
 * supaya render ulang React tidak menghapusnya; tanpa JS / IntersectionObserver kartu tetap tampil.
 */
export const useScrollReveal = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined' || reduced()) return;
    const io = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach((e, i) => {
        const el = e.target as HTMLElement;
        io.unobserve(el);
        el.style.setProperty('--sr-delay', `${Math.min(i, 5) * STEP}ms`);
        el.dataset.sr = 'in';
      });
    }, { rootMargin: '0px 0px -6% 0px' });

    const scan = () => document.querySelectorAll<HTMLElement>(TARGETS).forEach(el => { el.dataset.sr = 'wait'; io.observe(el); });
    scan();
    // Halaman lazy & blok <Staged> dipasang belakangan
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect(); io.disconnect();
      document.querySelectorAll<HTMLElement>('[data-sr]').forEach(el => { delete el.dataset.sr; el.style.removeProperty('--sr-delay'); });
    };
  }, [enabled]);
};

const RIPPLE_HOST = '.pill, .icon-btn, .seg button, .nav-links a, .nav-sheet a, .rib-btn, .card.hoverable';

/** Gelombang tekan ala Material dari titik sentuh. Satu listener untuk seluruh halaman. */
export const useRipple = (enabled: boolean) => {
  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || reduced()) return;
      const host = (e.target as Element | null)?.closest?.<HTMLElement>(RIPPLE_HOST);
      if (!host || host.matches(':disabled')) return;
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      const clip = document.createElement('i');
      clip.className = 'ripple';
      clip.setAttribute('aria-hidden', 'true');
      const wave = document.createElement('b');
      wave.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
      clip.appendChild(wave);
      host.appendChild(clip);
      window.setTimeout(() => clip.remove(), 650);
    };
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onDown);
  }, [enabled]);
};
