import { describe, it, expect } from 'vitest';
import { fitDimensions, toWebpFileName, optimizeImageToWebp } from './imageOptimize';

describe('imageOptimize', () => {
  it('menghitung dimensi baru dengan mempertahankan rasio aspek', () => {
    expect(fitDimensions(3840, 2160, 1920)).toEqual({ width: 1920, height: 1080 });
    expect(fitDimensions(1080, 3840, 1920)).toEqual({ width: 540, height: 1920 });
    expect(fitDimensions(1200, 800, 1920)).toEqual({ width: 1200, height: 800 });
  });

  it('mengubah ekstensi nama file menjadi .webp', () => {
    expect(toWebpFileName('foto-proyek.png')).toBe('foto-proyek.webp');
    expect(toWebpFileName('banner.v2.JPG')).toBe('banner.v2.webp');
    expect(toWebpFileName('tanpa-ekstensi')).toBe('tanpa-ekstensi.webp');
  });

  it('melewati file SVG, GIF, dan non-gambar tanpa mengubahnya', async () => {
    const svg = new File(['<svg></svg>'], 'logo.svg', { type: 'image/svg+xml' });
    const gif = new File(['GIF89a'], 'anim.gif', { type: 'image/gif' });
    const pdf = new File(['%PDF'], 'cv.pdf', { type: 'application/pdf' });

    expect(await optimizeImageToWebp(svg)).toBe(svg);
    expect(await optimizeImageToWebp(gif)).toBe(gif);
    expect(await optimizeImageToWebp(pdf)).toBe(pdf);
  });
});
