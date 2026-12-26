// src/pages/CertificatesPage.tsx — /sertifikat : semua sertifikat, lisensi & pelatihan + preview gambar.
import React, { useState } from 'react';
import { useContent } from '../content/ContentContext';
import { useLang } from '../contexts/LanguageContext';
import { Icon, PageHero, useTitle, useHashTarget, Modal, Staged, Swipe, cld } from '../components/ui';
import { pick, fmtRange } from '../content/derive';
import { downloadUrl } from '../utils/saveFile';
import type { Certificate, CertCategory } from '../content/types';

const CAT: Record<CertCategory, { id: string; en: string; icon: string }> = {
  license: { id: 'Lisensi', en: 'License', icon: 'award' },
  training: { id: 'Pelatihan', en: 'Training', icon: 'cap' },
  cert: { id: 'Sertifikat', en: 'Certificate', icon: 'check' },
};

/** Unit kompetensi / materi yang dipelajari dalam satu sertifikat. */
const Units: React.FC<{ units?: Certificate['units']; dark?: boolean }> = ({ units, dark }) => {
  const { lang, t } = useLang();
  if (!units?.length) return null;
  return (
    <div className="mt-16">
      <div className="eyebrow" style={dark ? { color: 'var(--on-ink-dim)' } : undefined}>{t('Unit kompetensi yang dipelajari', 'Competency units covered')}</div>
      <ul className="task-list" style={{ marginTop: 10 }}>
        {units.map((u, i) => (
          <li key={i} className="row gap-8 small" style={{ alignItems: 'flex-start', listStyle: 'none' }}>
            <span className="check" aria-hidden="true" style={{ marginTop: 1 }}><Icon name="check" size={12} /></span>
            <span>{pick(u, lang)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const CertificatesPage: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  useTitle(`${t('Sertifikat', 'Certificates')} | ${content.profile.name}`);
  const hash = useHashTarget();
  const [f, setF] = useState<CertCategory | 'all'>('all');
  const [view, setView] = useState<Certificate | null>(null);
  const certs = content.certificates;
  const list = f === 'all' ? certs : certs.filter(c => c.category === f);
  const count = (c: CertCategory) => certs.filter(x => x.category === c).length;

  return (
    <main id="main" tabIndex={-1} className="shell page-in">
      <div className="frame">
        <PageHero crumb={t('Sertifikat', 'Certificates')} title={t('Sertifikat & lisensi', 'Certificates & licenses')}
          lead={t('Kompetensi yang sudah diuji dan diakui, lisensi profesi BNSP, pelatihan berbasis SKKNI, dan sertifikasi lainnya.', 'Tested and recognized competencies, BNSP professional licenses, SKKNI-based training, and other certifications.')}
          aside={<div className="row gap-24">
            {(['license', 'training', 'cert'] as CertCategory[]).map(c => (
              <div key={c}><div className="num-xl">{count(c)}</div><div className="xs muted">{pick(CAT[c], lang)}</div></div>
            ))}
          </div>} />

        <div className="seg mb-24">
          {(['all', 'license', 'training', 'cert'] as const).map(k => (
            <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{k === 'all' ? t('Semua', 'All') : pick(CAT[k], lang)}</button>
          ))}
        </div>

        {list.length === 0 ? <div className="empty">{t('Belum ada data.', 'Nothing yet.')}</div> : (
          <Swipe label={t('Daftar sertifikat, geser kanan/kiri', 'Certificates, swipe left/right')}>
            {list.map(c => (
              <Staged key={c.id} minHeight={380} eager={hash === c.id}>
              <article key={c.id} id={c.id} className={`card ${c.category === 'license' ? 'dark' : ''} hoverable stack`}
                style={hash === c.id ? { boxShadow: '0 0 0 3px var(--yellow), var(--shadow-lg)' } : undefined}>
                <button onClick={() => setView(c)} style={{ border: 0, background: 'none', padding: 0, textAlign: 'left' }} aria-label={t('Lihat sertifikat', 'View certificate')}>
                  {c.imageUrl
                    ? <img className="thumb" src={cld(c.imageUrl, 640)} alt={pick(c.name, lang)} loading="lazy" decoding="async" />
                    : <div className="thumb row" style={{ justifyContent: 'center', background: c.category === 'license' ? 'var(--ink-2)' : 'var(--surface-strong)', color: c.category === 'license' ? 'var(--on-ink)' : 'var(--text-2)' }}><Icon name={CAT[c.category].icon} size={40} /></div>}
                </button>
                <div className="row between gap-8 mt-16">
                  <span className={`chip ${c.category === 'license' ? 'yellow' : ''}`}>{pick(CAT[c.category], lang)}</span>
                  <span className="xs muted">{fmtRange(c.year, lang)}</span>
                </div>
                <h2 className="h-card mt-8">{pick(c.name, lang)}</h2>
                <div className="row gap-8 mt-8" style={{ alignItems: 'center' }}>
                  {c.issuerLogo && <img className="issuer-logo" src={cld(c.issuerLogo, 96)} alt="" loading="lazy" decoding="async" />}
                  <div className="small muted">{c.issuer}</div>
                </div>
                {c.code && <div className="xs faint">{t('Kode unit', 'Unit code')}: {c.code}</div>}
                {pick(c.desc, lang) && <p className="small muted mt-8">{pick(c.desc, lang)}</p>}
                <Units units={c.units} dark={c.category === 'license'} />
                <div className="row gap-8 mt-16" style={{ marginTop: 'auto', paddingTop: 16 }}>
                  <button className="pill sm" onClick={() => setView(c)} style={c.category === 'license' ? { color: 'var(--on-ink)', borderColor: 'var(--ink-2)' } : undefined}><Icon name="eye" size={13} />{t('Lihat', 'View')}</button>
                  {c.credentialUrl && <a className="pill sm" href={c.credentialUrl} target="_blank" rel="noreferrer" style={c.category === 'license' ? { color: 'var(--on-ink)', borderColor: 'var(--ink-2)' } : undefined}><Icon name="external" size={13} />{t('Verifikasi', 'Verify')}</a>}
                </div>
              </article>
              </Staged>
            ))}
          </Swipe>
        )}
      </div>

      <Modal open={!!view} onClose={() => setView(null)} label={view ? pick(view.name, lang) : ''}>
        {view && (<>
          {view.imageUrl ? <img src={cld(view.imageUrl, 1600)} alt={`${pick(view.name, lang)}${view.imageUrl2 ? ` (${t('depan', 'front')})` : ''}`} style={{ width: '100%', borderRadius: 16 }} />
            : <div className="empty">{t('Gambar sertifikat belum diunggah. Tambahkan lewat CMS.', 'No certificate image yet. Add one in the CMS.')}</div>}
          {view.imageUrl2 && <img src={cld(view.imageUrl2, 1600)} alt={`${pick(view.name, lang)} (${t('belakang', 'back')})`} loading="lazy" style={{ width: '100%', borderRadius: 16, marginTop: 12 }} />}
          <h2 className="h-2 mt-16">{pick(view.name, lang)}</h2>
          <p className="muted row gap-8" style={{ alignItems: 'center' }}>{view.issuerLogo && <img className="issuer-logo" src={cld(view.issuerLogo, 96)} alt="" decoding="async" />}<span>{view.issuer} · {fmtRange(view.year, lang)}{view.code ? ` · ${view.code}` : ''}</span></p>
          {pick(view.desc, lang) && <p className="muted mt-8">{pick(view.desc, lang)}</p>}
          {view.imageUrl && (
            <div className="row wrap gap-8 mt-16">
              <button type="button" className="pill dark" onClick={() => downloadUrl(view.imageUrl, 'sertifikat-depan.jpg')}><Icon name="download" size={15} />{view.imageUrl2 ? t('Unduh halaman depan', 'Download front page') : t('Unduh dokumen', 'Download document')}</button>
              {view.imageUrl2 && <button type="button" className="pill dark" onClick={() => downloadUrl(view.imageUrl2 as string, 'sertifikat-belakang.jpg')}><Icon name="download" size={15} />{t('Unduh halaman belakang', 'Download back page')}</button>}
            </div>
          )}
          <Units units={view.units} />
        </>)}
      </Modal>
    </main>
  );
};

export default CertificatesPage;
