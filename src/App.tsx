// src/App.tsx — routing. Semua halaman & CMS di-lazy-load; kode halaman yang dibuka ikut di-preload lewat HTML-nya (scripts/prerender-meta.js).
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider, useLang } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ContentProvider } from './content/ContentContext';
import { Navbar, Footer, Floaters } from './components/Layout';
import { useCursorFx } from './components/ui';
import { useScrollFx } from './hooks/useScrollFx';
import { useRipple, useScrollReveal } from './hooks/useAccentFx';
import AmbientParallax from './components/AmbientParallax';
import ShareSheet from './components/ShareSheet';
import seo from './seo/routes.json';

/** Meta description / canonical / Open Graph per halaman (sumber sama dengan scripts/prerender-meta.js). */
const setHeadMeta = (pathname: string) => {
  const meta = (seo.routes as Record<string, { title: string; description: string }>)[pathname];
  if (!meta) return;
  const url = seo.site + (pathname === '/' ? '' : pathname);
  const upsert = (sel: string, make: () => HTMLElement, attr: string, value: string) => {
    let el = document.head.querySelector(sel) as HTMLElement | null;
    if (!el) { el = make(); document.head.appendChild(el); }
    el.setAttribute(attr, value);
  };
  const meta_ = (key: string, attr = 'name') => () => { const m = document.createElement('meta'); m.setAttribute(attr, key); return m; };
  upsert('meta[name="description"]', meta_('description'), 'content', meta.description);
  upsert('meta[property="og:title"]', meta_('og:title', 'property'), 'content', meta.title);
  upsert('meta[property="og:description"]', meta_('og:description', 'property'), 'content', meta.description);
  upsert('meta[property="og:url"]', meta_('og:url', 'property'), 'content', url);
  upsert('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; }, 'href', url);
};

/** Seperti lazy(), tapi kode yang sudah terunduh langsung dirender: tanpa pemuat dan tanpa jeda ±500 ms bawaan Suspense. */
type PageModule = { default: React.ComponentType };
const page = (load: () => Promise<PageModule>) => {
  let mod: PageModule | undefined;
  const get = () => load().then(m => (mod = m));
  const View = lazy(() => (mod ? { then: (ok: (m: PageModule) => void) => ok(mod!) } as unknown as Promise<PageModule> : get()));
  return { View, get };
};
const PAGES: Record<string, ReturnType<typeof page>> = {
  '/': page(() => import('./pages/Home')),
  '/profil': page(() => import('./pages/Profile')),
  '/pengalaman': page(() => import('./pages/ExperiencePage')),
  '/pendidikan': page(() => import('./pages/EducationPage')),
  '/sertifikat': page(() => import('./pages/CertificatesPage')),
  '/keahlian': page(() => import('./pages/SkillsPage')),
  '/layanan': page(() => import('./pages/ServicesPage')),
  '/portofolio': page(() => import('./pages/PortfolioPage')),
  '/portofolio/:id': page(() => import('./pages/PortfolioArticle')),
  '/kontak': page(() => import('./pages/ContactPage')),
};

/** Siapkan kode halaman yang dibuka sebelum render pertama (src/index.tsx). */
export const preparePage = (pathname: string): Promise<unknown> => {
  const path = pathname.replace(/\/+$/, '') || '/';
  return (PAGES[path] || (path.startsWith('/portofolio/') ? PAGES['/portofolio/:id'] : undefined))?.get() ?? Promise.resolve();
};

const CvPage = lazy(() => import('./pages/CvPage'));
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminPanel = lazy(() => import('./admin/AdminPanel'));

/** Unduh kode halaman lain saat browser senggang (±15 KB) supaya pindah halaman langsung tampil. */
const warmPages = () => {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  [...Object.values(PAGES).map(p => p.get), () => import('./components/CommandPalette')].forEach(load => load().catch(() => {}));
};

const Loading: React.FC = () => (
  <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><div className="spinner" aria-label="Loading" /></div>
);

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <Loading />;
  // Belum login: ke halaman login, lalu kembali ke halaman asal (mis. /cv) setelah berhasil masuk
  return isAdmin ? <>{children}</> : <Navigate to="/admin/login" replace state={{ from: pathname }} />;
};

const NotFound: React.FC = () => {
  const { t } = useLang();
  return (
    <main id="main" tabIndex={-1} className="shell page-in">
      <div className="frame center" style={{ padding: '80px 20px' }}>
        <div className="num-xl" style={{ fontSize: 'clamp(5rem,16vw,9rem)' }}>404</div>
        <p className="muted mt-16">{t('Halaman yang kamu cari tidak ditemukan.', "The page you're looking for doesn't exist.")}</p>
        <div className="row gap-8 mt-24" style={{ justifyContent: 'center' }}>
          <Link to="/" className="pill dark lg">{t('Ke Dashboard', 'To Dashboard')}</Link>
          <Link to="/kontak" className="pill lg">{t('Kontak', 'Contact')}</Link>
        </div>
      </div>
    </main>
  );
};

const Shell: React.FC = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  useCursorFx(!isAdmin);
  useScrollFx(!isAdmin);
  useScrollReveal(!isAdmin);
  useRipple(!isAdmin);
  useEffect(() => {
    if (isAdmin) return;
    const id = setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(warmPages) : warmPages()), 2500);
    return () => clearTimeout(id);
  }, [isAdmin]);
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); setHeadMeta(pathname); }, [pathname]);
  return (
    <>
      {!isAdmin && <AmbientParallax />}
      {!isAdmin && <Navbar />}
      <ShareSheet />
      <Suspense fallback={<Loading />}>
        <Routes>
          {Object.entries(PAGES).map(([path, { View }]) => <Route key={path} path={path} element={<View />} />)}
          <Route path="/cv" element={<Protected><CvPage /></Protected>} />
          {/* URL lama tetap jalan */}
          <Route path="/about" element={<Navigate to="/profil" replace />} />
          <Route path="/services" element={<Navigate to="/layanan" replace />} />
          <Route path="/portfolio" element={<Navigate to="/portofolio" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<Protected><AdminPanel /></Protected>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {/* di dalam Suspense: footer baru tampil bersama halamannya, tidak melompat */}
        {!isAdmin && <Footer />}
      </Suspense>
      {!isAdmin && <Floaters />}
    </>
  );
};

const App: React.FC = () => (
  <BrowserRouter>
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ContentProvider>
            <Shell />
          </ContentProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;
