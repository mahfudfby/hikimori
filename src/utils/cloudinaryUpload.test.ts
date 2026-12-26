import { expect, test } from 'vitest';
import { webpUrl } from './cloudinaryUpload';

const U = 'https://res.cloudinary.com/x/image/upload/';
test('webpUrl: semua format menjadi alamat WebP, GIF tetap bergerak', () => {
  expect(webpUrl(`${U}v1/hikimori/a.webp`, 'webp')).toBe(`${U}v1/hikimori/a.webp`);
  for (const f of ['jpg', 'png', 'heic', 'svg', 'avif']) expect(webpUrl(`${U}v1/hikimori/a.${f}`, f)).toBe(`${U}v1/hikimori/a.webp`);
  expect(webpUrl(`${U}v1/hikimori/a.gif`, 'gif')).toBe(`${U}fl_awebp/v1/hikimori/a.webp`);
});
