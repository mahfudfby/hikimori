import { test, expect } from 'vitest';
import { companyLogo, linkCompanyLogos, syncCompanyLogo } from './derive';
import type { Experience, SiteContent } from './types';

const exp = (id: string, company: string, logoUrl = '', refId = '') => ({ id, company, logoUrl, refId } as Experience);
const exps = [exp('1', 'UD Duta Pangan', 'duta.png'), exp('2', 'Lancar Jaya Kota Malang', 'lancar.png'), exp('3', 'Tanpa Logo'), exp('4', 'Dinas Kesehatan Nganjuk', 'dinkes.png')];

test('companyLogo: abaikan huruf besar, spasi, bentuk usaha; nama sebagian cocok', () => {
  for (const n of ['UD Duta Pangan', '  duta pangan ', 'CV. Duta Pangan', 'Duta Pangan (Nganjuk)']) expect(companyLogo(n, exps)).toBe('duta.png');
  expect(companyLogo('Lancar Jaya Malang', exps)).toBe('lancar.png');
});

test('companyLogo: kosong / perusahaan lain / tanpa logo → undefined', () => {
  for (const n of [undefined, '', 'PT', 'PT Lain', 'Tanpa Logo', 'Dinas Sosial PPPA Kab Nganjuk']) expect(companyLogo(n, exps)).toBeUndefined();
});

test('companyLogo: logo bawaan dipakai sampai ada upload di Pengalaman', () => {
  expect(companyLogo('PT. Richeese Kuliner Indonesia', exps)).toBe('/hero/logo-richeese.webp');
  expect(companyLogo('Grab', exps)).toBe('/hero/logo-grab.webp');
  expect(companyLogo('PT. Richeese Kuliner Indonesia', [exp('9', 'Richeese Kuliner Indonesia', 'baru.png')])).toBe('baru.png');
});

test('linkCompanyLogos: isi yang kosong saja', () => {
  const c = linkCompanyLogos({
    experience: [...exps, exp('5', 'Duta Pangan')],
    references: [{ id: 'r1', company: 'UD Duta Pangan' }, { id: 'r2', company: 'UD Duta Pangan', issuerLogo: 'sendiri.png' }],
    certificates: [{ id: 'c1', issuer: 'BNSP' }],
  } as unknown as SiteContent);
  expect(c.experience[4].logoUrl).toBe('duta.png');
  expect(c.references.map(r => r.issuerLogo)).toEqual(['duta.png', 'sendiri.png']);
  expect(c.certificates[0].issuerLogo).toBeUndefined();
});

test('syncCompanyLogo: ganti satu → semua posisi di perusahaan itu ikut, yang lain tidak', () => {
  const prev = [exp('a', 'UD Duta Pangan', 'lama.png'), exp('b', 'Duta Pangan', 'lama.png'), exp('c', 'Grab', 'grab.png')];
  const set = (logo: string) => syncCompanyLogo(prev, prev.map(e => (e.id === 'b' ? { ...e, logoUrl: logo } : e))).map(e => e.logoUrl);
  expect(set('baru.png')).toEqual(['baru.png', 'baru.png', 'grab.png']);
  expect(set('')).toEqual(['', '', 'grab.png']);
});
