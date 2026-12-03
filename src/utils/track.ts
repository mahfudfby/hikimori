// src/utils/track.ts — custom event Vercel Analytics + Umami (opsional) untuk klik penting (CV, kontak, portofolio).
// Satu pendengar klik global, jadi tombol tidak perlu diubah satu per satu. Tombol CV diberi data-track="CV".
import { track } from '@vercel/analytics';

/** Kirim event ke Vercel Analytics dan Umami (bila aktif), kecuali di halaman /admin. */
export const trackEvent = (name: string, data?: Record<string, string>) => {
  if (!import.meta.env.PROD) return;
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) return;
  try { track(name, data); } catch { /* abaikan */ }
  try { window.umami?.track?.(name, data); } catch { /* abaikan */ }
};

/** Muat skrip analytics tanpa cookie tambahan (Umami / Cloudflare Web Analytics) bila env dipasang. */
export const injectOptionalAnalytics = () => {
  if (!import.meta.env.PROD || typeof document === 'undefined') return;
  if (window.location.pathname.startsWith('/admin')) return;

  const umamiUrl = import.meta.env.VITE_UMAMI_SCRIPT_URL as string | undefined;
  const umamiId = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
  if (umamiUrl && umamiId && !document.querySelector('script[data-hk-umami]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = umamiUrl;
    s.setAttribute('data-website-id', umamiId);
    s.setAttribute('data-hk-umami', '1');
    document.head.appendChild(s);
  }

  const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN as string | undefined;
  if (cfToken && !document.querySelector('script[data-hk-cf]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
    s.setAttribute('data-hk-cf', '1');
    document.head.appendChild(s);
  }
};

/** Nama event + properti dari link yang diklik, atau null bila bukan klik yang dihitung. */
export const classifyClick = (a: HTMLAnchorElement): { name: string; data?: Record<string, string> } | null => {
  if (a.dataset.track) return { name: a.dataset.track };
  const href = a.getAttribute('href') || '';
  const from = window.location.pathname;
  if (/^https:\/\/wa\.me\//i.test(href)) return { name: 'Kontak', data: { via: 'WhatsApp', from } };
  if (/^mailto:/i.test(href)) return { name: 'Kontak', data: { via: 'Email', from } };
  if (/linkedin\.com\//i.test(href)) return { name: 'Kontak', data: { via: 'LinkedIn', from } };
  const m = href.match(/^\/portofolio\/([^/?#]+)/);
  if (m) return { name: 'Buka Portofolio', data: { id: m[1], from } };
  return null;
};

export const startClickTracking = () => {
  document.addEventListener('click', e => {
    if (e.defaultPrevented || window.location.pathname.startsWith('/admin')) return;
    const a = (e.target as Element | null)?.closest?.('a');
    const ev = a && classifyClick(a);
    if (ev) trackEvent(ev.name, ev.data);
  });
};
