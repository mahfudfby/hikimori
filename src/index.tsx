// src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './utils/autosize';
import './utils/autoHyphen';
import App, { preparePage } from './App';
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { startClickTracking, injectOptionalAnalytics } from './utils/track';

const start = () => {
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  // Tutup intro (index.html) setelah frame pertama aplikasi siap.
  // rAF = saat frame pertama tergambar; timer = cadangan bila rAF ditahan browser (tab latar / pane tersembunyi).
  const introDone = () => window.__hkIntroDone?.();
  requestAnimationFrame(() => requestAnimationFrame(introDone));
  setTimeout(introDone, 300);
};
preparePage(window.location.pathname).then(start, start);

// Vercel Web Analytics (tanpa cookie) + Speed Insights (Core Web Vitals pengunjung nyata) + event klik CV/kontak/portofolio.
// Hanya production; halaman CMS tidak dihitung.
if (import.meta.env.PROD) {
  const notAdmin = <T extends { url: string }>(e: T) => (new URL(e.url).pathname.startsWith('/admin') ? null : e);
  inject({ mode: 'production', beforeSend: notAdmin });
  injectSpeedInsights({ beforeSend: notAdmin });
  injectOptionalAnalytics();
  startClickTracking();
}

// Service worker (cache aset statis) — hanya di production build.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
