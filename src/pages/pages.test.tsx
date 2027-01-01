import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ContentProvider } from '../content/ContentContext';
import AmbientParallax from '../components/AmbientParallax';
import indexHtml from '../../index.html?raw';
import introJs from '../../public/intro/intro.js?raw';
import Home from './Home';
import PortfolioArticle from './PortfolioArticle';

const post = {
  id: 'p1', slug: 'proyek', title: 'Judul Proyek', subtitle: '', videoUrl: '', blocks: [], category: 'Web', description: 'Ringkasan',
  imageUrl: '', tags: [], client: '', year: '2026', hashtags: [], seoTitle: '', seoDesc: '', keywords: [], order: 0,
};
vi.mock('../hooks/usePortfolio', () => ({ usePortfolio: () => ({ items: [post], loading: false, error: null }) }));

vi.mock('../contexts/AuthContext', () => ({ useAuth: () => ({ user: null, isAdmin: false, loading: false }) }));

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = ((media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })) as any;
  (globalThis as any).ResizeObserver = (globalThis as any).IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
});

let root: Root;
afterEach(async () => { await act(async () => root.unmount()); document.body.innerHTML = ''; });

const render = async (path: string) => {
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => {
    root.render(
      <LanguageProvider><ThemeProvider><ContentProvider><MemoryRouter initialEntries={[path]}>
        <AmbientParallax />
        <Routes><Route path="/" element={<Home />} /><Route path="/portofolio/:id" element={<PortfolioArticle />} /></Routes>
      </MemoryRouter></ContentProvider></ThemeProvider></LanguageProvider>,
    );
  });
  return host;
};

it('Beranda: hero di atas dasbor, satu h1, tanpa ornamen', async () => {
  const host = await render('/');
  expect(host.querySelector('.hb-wrap ~ .frame')).not.toBeNull();
  expect(host.querySelectorAll('h1')).toHaveLength(1);
  expect(host.querySelector('.orn, .hero-shapes')).toBeNull();
});

it('Artikel portofolio tampil tanpa ornamen', async () => {
  const host = await render('/portofolio/proyek');
  expect(host.textContent!.replace(/­/g, '')).toContain('Judul Proyek');
  expect(host.querySelector('.mag-ornament')).toBeNull();
});

it('index.html: foto hero dimuat awal dan layar intro dilepas dari halaman', async () => {
  await render('/');
  expect(indexHtml).toContain('/hero/model.webp');
  expect(indexHtml).toMatch(/removeChild\(el\);.*\}, 1700\)/);
  expect(indexHtml).toContain("classList.add('out')");
});

it('intro: nama & jabatan tampil setelah animasi kode selesai; tidak pernah macet di layar putih', async () => {
  vi.useFakeTimers();
  const markup = indexHtml.match(/<div id="intro"[\s\S]*?<script>([\s\S]*?)<\/script>/)!;
  let script: HTMLScriptElement;
  const add = vi.spyOn(document.head, 'appendChild').mockImplementation((node) => { script = node as HTMLScriptElement; return node; });
  const start = () => { document.body.innerHTML = markup[0].split('<script>')[0]; new Function(markup[1])(); return document.getElementById('intro')!; };
  const free = vi.fn(), win = window as unknown as { hkIntro?: unknown };
  let finish = () => {};
  win.hkIntro = () => ({ start: (done: () => void) => { finish = done; }, free });

  const intro = start();
  expect(script!.getAttribute('src')).toMatch(/^\/intro\/intro\.js\?v=\d+$/);
  await vi.advanceTimersByTimeAsync(1500);
  expect(intro.className).toBe('wait');
  script!.onload!(new Event('load'));
  window.__hkIntroDone!();
  await vi.advanceTimersByTimeAsync(6000);
  expect(intro.className).toBe('');
  finish();
  expect(intro.className).toBe('named');
  expect(intro.textContent).toContain('Human Resources & Administration');
  await vi.advanceTimersByTimeAsync(2800);
  expect(intro.className).toBe('named out');
  await vi.advanceTimersByTimeAsync(1700);
  expect(document.getElementById('intro')).toBeNull();
  expect(free).toHaveBeenCalledTimes(1);

  // skrip tidak pernah selesai diunduh, gagal diunduh, atau WebGL2 tidak ada: web tetap terbuka
  for (const stuck of [() => {}, () => script.onerror!(new Event('error')), () => { win.hkIntro = () => { throw new Error('WebGL2 tidak tersedia'); }; script.onload!(new Event('load')); }]) {
    start();
    stuck();
    window.__hkIntroDone!();
    await vi.advanceTimersByTimeAsync(8000 + 2800 + 1700 + 100);
    expect(document.getElementById('intro')).toBeNull();
  }
  delete win.hkIntro; add.mockRestore(); vi.useRealTimers();
});

it('intro.js: tayang 6 detik, dan menolak bila WebGL2 tidak ada agar halaman langsung ke nama', () => {
  const [, dur, speed] = introJs.match(/var DUR = (\d+), SPEED = (\d+);/)!;
  expect(+dur / +speed).toBe(6);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  new Function(introJs)();
  const win = window as unknown as { hkIntro?: (host: HTMLElement) => unknown };
  expect(() => win.hkIntro!(document.createElement('div'))).toThrow();
  delete win.hkIntro; vi.restoreAllMocks();
});
