// @vitest-environment jsdom
import { test, expect, beforeEach, afterEach, vi, beforeAll, describe } from 'vitest';
import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { useRipple, useScrollReveal } from './useAccentFx';

beforeAll(() => { (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true; });

let trigger: (els: Element[]) => void;
class FakeIO {
  constructor(cb: IntersectionObserverCallback) {
    trigger = els => cb(els.map(target => ({ target, isIntersecting: true })) as any, this as any);
  }
  observe() {} unobserve() {} disconnect() {}
}

const App: React.FC<{ extra?: boolean }> = ({ extra }) => {
  useScrollReveal(true);
  useRipple(true);
  return (
    <div className="bento">
      <a className="card photo-card" /><div id="a" className="card" />
      {extra && <div id="b" className="card" />}
      <button className="pill">Tekan</button>
    </div>
  );
};

describe('useAccentFx', () => {
  let host: HTMLDivElement, root: Root;
  const motion = (reduce: boolean) => { (window as any).matchMedia = () => ({ matches: reduce }); };
  const render = (el: React.ReactElement) => act(async () => { root.render(el); });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIO);
    motion(false);
    host = document.createElement('div'); host.id = 'root';
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(async () => { await act(async () => root.unmount()); host.remove(); vi.unstubAllGlobals(); });

  test('kartu menunggu lalu tampil saat terlihat; kartu foto (LCP) tidak disembunyikan', async () => {
    await render(<App />);
    const a = host.querySelector<HTMLElement>('#a')!;
    expect(a.dataset.sr).toBe('wait');
    expect(host.querySelector<HTMLElement>('.photo-card')!.dataset.sr).toBeUndefined();
    trigger([a]);
    expect(a.dataset.sr).toBe('in');
  });

  test('kartu yang dipasang belakangan ikut diamati, yang sudah tampil tidak diulang', async () => {
    await render(<App />);
    trigger([host.querySelector('#a')!]);
    await render(<App extra />);
    expect(host.querySelector<HTMLElement>('#b')!.dataset.sr).toBe('wait');
    expect(host.querySelector<HTMLElement>('#a')!.dataset.sr).toBe('in');
  });

  test('judul halaman, filter, judul bagian & isi artikel ikut reveal; shape hias tidak', async () => {
    const Page = () => {
      useScrollReveal(true);
      return (
        <div className="frame">
          <header className="page-hero"><div className="hero-shapes" /><div className="yes" /></header>
          <div className="seg yes" /><h2 className="yes">Bagian</h2>
          <div className="mag-body"><p className="yes">Isi</p></div>
        </div>
      );
    };
    await render(<Page />);
    host.querySelectorAll<HTMLElement>('.yes').forEach(el => expect(el.dataset.sr).toBe('wait'));
    expect(host.querySelector<HTMLElement>('.hero-shapes')!.dataset.sr).toBeUndefined();
  });

  test('reduced-motion: tidak ada kartu disembunyikan dan tidak ada ripple', async () => {
    motion(true);
    await render(<App />);
    expect(host.querySelector('[data-sr]')).toBeNull();
    host.querySelector('.pill')!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    expect(host.querySelector('.ripple')).toBeNull();
  });

  test('ripple muncul saat ditekan lalu dibersihkan', async () => {
    await render(<App />);
    vi.useFakeTimers();
    host.querySelector('.pill')!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }));
    expect(host.querySelectorAll('.ripple')).toHaveLength(1);
    vi.advanceTimersByTime(700);
    expect(host.querySelector('.ripple')).toBeNull();
    vi.useRealTimers();
  });
});
