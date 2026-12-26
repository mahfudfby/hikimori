import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { heroProgress, useIntroGone } from './HeroBanner';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ''; });

describe('HeroBanner', () => {
  it('progres scroll dibatasi 0..1', () => {
    expect(heroProgress(-50, 200, 600)).toBe(0);
    expect(heroProgress(235, 200, 600)).toBe(0.5);
    expect(heroProgress(9999, 200, 600)).toBe(1);
  });

  it('menunggu sampai layar intro dilepas, bukan saat mulai membuka', async () => {
    document.body.innerHTML = '<div id="intro"></div><div id="root"></div>';
    const Probe = () => <>{useIntroGone() ? 'mulai' : 'tunggu'}</>;
    const host = document.getElementById('root')!;
    const root = createRoot(host);
    await act(async () => { root.render(<Probe />); });
    await act(async () => { document.getElementById('intro')!.classList.add('out'); });
    expect(host.textContent).toBe('tunggu');
    await act(async () => { document.getElementById('intro')!.remove(); });
    expect(host.textContent).toBe('mulai');
    await act(async () => { root.unmount(); });
  });
});
