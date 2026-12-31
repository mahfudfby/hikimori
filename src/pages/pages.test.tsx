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
  expect(indexHtml).toContain('removeChild(el); }, 1700');
  expect(indexHtml).toContain("classList.add('out')");
});

it('intro: nama & jabatan tampil setelah animasi selesai; video ditolak browser diganti gambar di canvas; tidak pernah macet di layar putih', async () => {
  vi.useFakeTimers();
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play'), pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const markup = indexHtml.match(/<div id="intro"[\s\S]*?<script>([\s\S]*?)<\/script>/)!;
  const start = () => { document.body.innerHTML = markup[0].split('<script>')[0]; new Function(markup[1])(); return document.getElementById('intro')!; };

  play.mockResolvedValue();
  let intro = start();
  await vi.advanceTimersByTimeAsync(1000);
  window.__hkIntroDone!();
  expect(intro.className).toBe('');
  intro.querySelector('video')!.dispatchEvent(new Event('ended'));
  expect(intro.className).toBe('named');
  expect(intro.textContent).toContain('Human Resources & Administration');
  await vi.advanceTimersByTimeAsync(2800);
  expect(intro.className).toBe('named out');
  await vi.advanceTimersByTimeAsync(1700);
  expect(document.getElementById('intro')).toBeNull();

  // ditolak: 2 gambar WebP disambung, digambar bergiliran sampai habis (50 md per gambar)
  const load = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  const pen = { drawImage: vi.fn() };
  const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(pen as never);
  let decode = true;
  vi.stubGlobal('Image', class { naturalWidth = 1; naturalHeight = 1; onload?: () => void; set src(_: string) { if (decode) setTimeout(() => this.onload!(), 1); } });
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  const riff = [82, 73, 70, 70, 4, 0, 0, 0, 87, 69, 66, 80];
  // potongan jaringan sengaja tidak sejajar dengan batas gambar
  const bytes = new Uint8Array([...riff, ...riff]), parts = [bytes.slice(0, 5), bytes.slice(5, 17), bytes.slice(17)];
  const get = vi.fn().mockResolvedValue({ ok: true, body: { getReader: () => ({ read: async () => { const value = parts.shift(); return { done: !value, value }; }, cancel: async () => {} }) } });
  vi.stubGlobal('fetch', get);
  play.mockRejectedValue(new Error('NotAllowedError'));
  intro = start();
  await vi.advanceTimersByTimeAsync(40);
  expect(get.mock.calls[0][0]).toMatch(/^\/intro\/(portrait|landscape)\.bin\?v=2$/);
  expect(intro.className).toBe('');
  await vi.advanceTimersByTimeAsync(200);
  expect(pen.drawImage).toHaveBeenCalledTimes(2);
  expect(intro.className).toBe('named');

  // layar putih macet: gambar tidak pernah selesai dimuat, unduhan menggantung, atau unduhan gagal → web tetap terbuka
  for (const stuck of [() => { decode = false; parts.push(bytes); }, () => get.mockReturnValue(new Promise(() => {})), () => get.mockRejectedValue(new Error('offline'))]) {
    stuck();
    start();
    window.__hkIntroDone!();
    await vi.advanceTimersByTimeAsync(10000 + 2800 + 1700 + 100);
    expect(document.getElementById('intro')).toBeNull();
  }
  load.mockRestore(); canvas.mockRestore(); vi.unstubAllGlobals();
  play.mockRestore(); pause.mockRestore(); vi.useRealTimers();
});
