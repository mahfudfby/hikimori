// src/components/HeroBanner.tsx — Banner utama Beranda: masuk setelah intro selesai, keluar mengikuti scroll
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { useLang } from '../contexts/LanguageContext';
import { CountUp, Logo } from './ui';
import { pick, careerMonths, relevantExp, sortExp } from '../content/derive';

/** 0 = banner utuh, 1 = semua elemen sudah keluar. `scrolled` = px sejak banner mulai menempel. */
export const heroProgress = (scrolled: number, pin: number, height: number): number =>
  Math.min(1, Math.max(0, scrolled / Math.max(1, pin + height * 0.45)));

/** true setelah layar intro (#intro di index.html) benar-benar dilepas dari halaman, bukan saat mulai membuka. */
export const useIntroGone = (): boolean => {
  const [gone, setGone] = useState(() => !document.getElementById('intro'));
  useEffect(() => {
    if (gone) return;
    const check = () => { if (!document.getElementById('intro')) { mo.disconnect(); setGone(true); } };
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true });
    check();
    return () => mo.disconnect();
  }, [gone]);
  return gone;
};

// Perusahaan di kartu hero (urutan tampil); logo lokal dipakai selama di panel admin belum diisi
const HERO_COMPANIES: { match: RegExp; logo?: string }[] = [
  { match: /archimax/i, logo: '/hero/logo-archimax.webp' },
  { match: /duta pangan/i },
  { match: /richeese/i, logo: '/hero/logo-richeese.webp' },
];

const FLOORS = Array.from({ length: 13 }, (_, i) => i);

const HeroBanner: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const go = useIntroGone();

  const relevant = relevantExp(content.experience);
  const companies = HERO_COMPANIES.flatMap(({ match, logo }) => {
    const jobs = sortExp(content.experience.filter(e => match.test(e.company)));
    return jobs.length ? [{ company: jobs[0].company, jobs, logo: jobs.find(e => e.logoUrl)?.logoUrl || logo }] : [];
  });
  const name = content.profile.name.split(',')[0];
  const words = pick(content.profile.title, lang).split(' ');
  const last = words.pop();

  // Keluar mengikuti scroll: satu variabel --p, geraknya diatur CSS (transform + opacity saja)
  useEffect(() => {
    const w = wrap.current, s = stage.current;
    if (!w || !s || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = parseFloat(getComputedStyle(s).top) || 0;
      const p = heroProgress(top - w.getBoundingClientRect().top, w.offsetHeight - s.offsetHeight, s.offsetHeight);
      s.style.setProperty('--p', p.toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  // Kedalaman 3D mengikuti kursor: model, gedung, dan teks bergeser dengan jarak berbeda
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--mx', '0'); e.currentTarget.style.setProperty('--my', '0');
  };

  return (
    <div ref={wrap} className="hb-wrap">
      <section ref={stage} className={`hb ${go ? 'go' : ''}`} onPointerMove={onMove} onPointerLeave={onLeave}>
        <div className="hb-scene">
        <div className="hb-shade" aria-hidden="true" />
        <div className="hb-tower" aria-hidden="true">
          <svg viewBox="0 0 300 560" preserveAspectRatio="xMaxYMax meet">
            {FLOORS.map(i => (
              <g key={i} transform={`translate(${Math.abs(6 - i) * 2.4} ${20 + i * 42})`}>
                <path d="M6 10Q150 -14 330 10V22Q150 -2 6 22Z" className="slab" />
                <path d="M14 22Q150 0 330 22V40Q150 22 14 40Z" className="glass" />
                {[40, 78, 116, 154, 192, 230, 268, 306].map(x => <path key={x} d={`M${x} 14V38`} className="mull" />)}
              </g>
            ))}
          </svg>
        </div>

        <div className="hb-model">
          <div className="hb-tilt">
            <img src="/hero/model.webp" srcSet="/hero/model-520.webp 520w, /hero/model.webp 710w" sizes="(max-width: 860px) 340px, 450px"
              width={710} height={1355} alt={name} decoding="async" {...{ fetchpriority: 'high' }} />
          </div>
        </div>

        </div>

        <div className="hb-text">
          <h1>
            <span className="hb-hi"><b>{name}</b></span>
            <span className="hb-title">{words.join(' ')} <b>{last}</b></span>
          </h1>
          <dl className="hb-stats">
            {[
              { v: careerMonths(relevant) / 12, d: 1, l: t('Tahun profesional', 'Professional years') },
              { v: relevant.length, d: 0, l: t('Posisi', 'Positions') },
              { v: content.certificates.length, d: 0, l: t('Sertifikat', 'Certificates') },
            ].map(s => (
              <div key={s.l}><dt>{s.l}</dt><dd>{go ? <CountUp to={s.v} decimals={s.d} /> : (0).toFixed(s.d)}</dd></div>
            ))}
          </dl>
        </div>

        <div className="hb-cards">
          {companies.map((c, i) => (
            <Link key={c.company} to={`/pengalaman?k=${c.jobs[0].category}`} className="hb-card" style={{ '--i': i } as React.CSSProperties}>
              <Logo src={c.logo} alt="" />
              <span className="hb-cap"><b>{c.company}</b><i>{c.jobs[0].location.split(',')[0]}</i></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HeroBanner;
