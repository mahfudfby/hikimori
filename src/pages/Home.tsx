// src/pages/Home.tsx — Dashboard ringkas. Tiap kartu = ringkasan; tombol ↗ membuka halaman detailnya.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../content/ContentContext';
import { useLang } from '../contexts/LanguageContext';
import { usePortfolio } from '../hooks/usePortfolio';
import { Icon, CardLink, CountUp, Reveal, Staged, isLite, cld, cldSet, Logo, Modal } from '../components/ui';
import {
  pick, monthsOf, fmtDuration, fmtPeriod, fmtRange, careerMonths, categoryShare, CATEGORY_LABEL, ageOf, lines, waLink, RELEVANT, relevantExp,
} from '../content/derive';
import type { Experience, Certificate, Reference } from '../content/types';
import { CvDownloadButton } from '../cv/CvButton';
import { HeroShapes } from '../components/AmbientParallax';
import FolioCover from '../components/FolioCover';
import { downloadUrl } from '../utils/saveFile';
import { mailLink } from '../utils/mailLink';

const SLIDE_MS = 6500;
const MAX_BARS = 10;

/* ───────── Header: sapaan + pill persentase + angka besar ───────── */
const DashTop: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  // Hanya pengalaman profesional/relevan (HR & Admin, IT, Operasional) — pekerjaan lapangan & part-time
  // tetap lengkap di /pengalaman, tapi tidak mendominasi kesan pertama dashboard.
  const relevant = relevantExp(content.experience);
  const share = categoryShare(relevant, RELEVANT);
  const years = careerMonths(relevant) / 12;
  const styles = ['dark', 'yellow', 'stripe'];
  const [nameMain, ...deg] = content.profile.name.split(',');
  const nameDeg = deg.join(',').trim();
  return (
    <section className="dash-top parallax-hero">
      <HeroShapes />
      <div style={{ minWidth: 0 }}>
        <h1 className="h-hero">{nameMain}{nameDeg && <span className="hero-deg">{nameDeg}</span>}</h1>
        <p className="hero-sub">{pick(content.profile.title, lang)} · {content.profile.location.split(',')[0]}</p>
        <div className="xs faint mt-24">{t('Komposisi pengalaman profesional', 'Professional experience mix')}</div>
        <div className="dash-pills mt-8" style={{ '--cols': share.map(s => `${Math.max(2, Math.round(s.pct / 7))}fr`).join(' ') }}>
          {share.map((s, i) => (
            <div key={s.key} style={{ minWidth: 0 }}>
              <div className="lbl">{pick(CATEGORY_LABEL[s.key], lang)}</div>
              <Link to={`/pengalaman?k=${s.key}`} className={`pill ${styles[i]}`} title={fmtDuration(s.months, lang)}>{s.pct}%</Link>
            </div>
          ))}
        </div>
      </div>
      <div className="dash-side">
        <div className="dash-badges">
          {content.profile.openToWork && <span className="chip yellow">● {pick(content.contact.availability, lang)}</span>}
          {content.profile.socials.linkedin && (
            <a className="pill white sm" href={`https://linkedin.com/in/${content.profile.socials.linkedin}`} target="_blank" rel="noopener noreferrer"><Icon name="linkedin" size={15} />LinkedIn</a>
          )}
        </div>
      <div className="dash-stats">
        {[
          { icon: 'briefcase', v: years, d: 1, l: t('Tahun profesional', 'Professional years') },
          { icon: 'users', v: relevant.length, d: 0, l: t('Posisi', 'Positions') },
          { icon: 'award', v: content.certificates.length, d: 0, l: t('Sertifikat', 'Certificates') },
        ].map(s => (
          <div key={s.l} className="row gap-8" style={{ alignItems: 'flex-end' }}>
            <div className="stack gap-4" style={{ paddingBottom: 6 }}>
              <span className="icon-btn sm" style={{ width: 26, height: 26, flexBasis: 26 }}><Icon name={s.icon} size={13} /></span>
              <span className="xs muted" style={{ whiteSpace: 'nowrap' }}>{s.l}</span>
            </div>
            <span className="num-xl"><CountUp to={s.v} decimals={s.d} /></span>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
};

/* ───────── Kartu foto profil ───────── */
const PhotoCard: React.FC = () => {
  const { content } = useContent();
  const { lang } = useLang();
  const p = content.profile;
  return (
    <Link to="/profil" className="card photo-card hoverable b-photo" style={{ textDecoration: 'none' }}>
      {/* HP maks. 540 px (layar DPR tinggi tidak perlu 900 px untuk kartu ini) — sama persis dengan preload di index.html */}
      <picture>
        <source media="(max-width: 680px)" srcSet={cldSet(p.photoUrl, [360, 540])} sizes="92vw" />
        <img src={cld(p.photoUrl, 640)} srcSet={cldSet(p.photoUrl, [640, 900])} sizes="(max-width: 1180px) 46vw, 300px"
          alt={p.name} {...{ fetchpriority: "high" }} decoding="async" width={600} height={760} />
      </picture>
      <div className="meta">
        <div style={{ minWidth: 0 }}>
          <div className="h-card" style={{ fontSize: '1.35rem' }}>{p.name.split(',')[0]}</div>
          <div className="small" style={{ opacity: 0.8 }}>{pick(p.title, lang)}</div>
        </div>
        {p.badge && <span className="pill">{p.badge}</span>}
      </div>
    </Link>
  );
};

/* ───────── Progress: grafik batang durasi tiap pengalaman ───────── */
const ProgressCard: React.FC<{ exps: Experience[]; idx: number; onPick: (i: number) => void }> = ({ exps, idx, onPick }) => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const months = exps.map(e => monthsOf(e.start, e.end));
  const max = Math.max(1, ...months);
  const total = careerMonths(content.experience);
  const cur = exps[idx];
  // "Kota Malang, Jawa Timur" → "Malang"
  const city = (loc: string) => (loc || '').split(',')[0].trim().replace(/^(Kota|Kabupaten|Kab\.)\s+/i, '');
  const cities = Array.from(new Set(exps.map(e => city(e.location)).filter(c => c && c !== 'Indonesia')));
  return (
    <div className="card b-progress">
      <div className="card-head">
        <h2 className="h-card">{t('Pengalaman', 'Experience')}</h2>
        <CardLink to="/pengalaman" label={t('Detail pengalaman', 'Experience details')} />
      </div>
      <div className="row gap-12">
        <span className="num-lg">{(total / 12).toFixed(1)} <span style={{ fontSize: '1.1rem' }}>{t('tahun', 'years')}</span></span>
        <span className="xs muted" style={{ lineHeight: 1.3 }} title={t('Periode menganggur tidak dihitung', 'Unemployed periods are excluded')}>{t('Total masa kerja', 'Total work time')}<br />{t('semua bidang', 'all fields')}</span>
        {cur?.location && (
          <a key={cur.id} className="prog-pill" href={`https://maps.google.com/?q=${encodeURIComponent(`${cur.company} ${cur.location}`)}`} target="_blank" rel="noopener noreferrer"
            title={`${t('Lokasi kerja', 'Work location')}: ${cur.company}, ${cur.location}`}>
            <Icon name="map" size={12} />{city(cur.location)}
          </a>
        )}
      </div>
      <div className="bars" role="listbox" aria-label={t('Pilih pengalaman', 'Pick an experience')}>
        {exps.map((e, i) => {
          // Maks. 10 batang terbaru → tiap batang ≥ 24 px (standar target sentuh). Riwayat lengkap ada di /pengalaman.
          if (i < exps.length - MAX_BARS) return null;
          const h = Math.max(10, Math.round((months[i] / max) * 100));
          const on = i === idx;
          return (
            <button key={e.id} className={`bar ${on ? 'on' : ''}`} onClick={() => onPick(i)} role="option" aria-selected={on}
              title={`${pick(e.position, lang)}, ${e.company} (${fmtDuration(months[i], lang)})`}>
              {on && <span className="pill yellow sm tip">{fmtDuration(months[i], lang, true)}</span>}
              <span className="ghost" />
              <span className="stick" style={{ height: `${h * 0.62}%` }} />
              <span className="dot" />
              <span className="lab">{on || i === Math.max(0, exps.length - MAX_BARS) || (e.start || '').slice(0, 4) !== (exps[i - 1]?.start || '').slice(0, 4) ? `'${(e.start || '').slice(2, 4)}` : ' '}</span>
            </button>
          );
        })}
      </div>
      {cur?.location && ( // desktop: kota besar di bawah kartu (HP: pil kecil di atas)
        <div className="prog-loc">
          <a key={cur.id} className="prog-city" href={`https://maps.google.com/?q=${encodeURIComponent(`${cur.company} ${cur.location}`)}`} target="_blank" rel="noopener noreferrer"
            title={t('Buka di Google Maps', 'Open in Google Maps')}>
            <span className="icon-btn sm"><Icon name="map" size={15} /></span>
            <span className="grow" style={{ minWidth: 0 }}>
              <span className="eyebrow">{t('Lokasi kerja', 'Work location')}</span>
              <span className="prog-city-name">{city(cur.location)}</span>
              <span className="xs muted">{cur.company}</span>
            </span>
          </a>
          {cities.length > 1 && (
            <div className="row wrap gap-4 mt-8" aria-label={t('Kota tempat bekerja', 'Cities worked in')}>
              {cities.map(c => <span key={c} className={`chip ${c === city(cur.location) ? 'yellow' : ''}`}>{c}</span>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ───────── Time tracker → deskripsi pekerjaan (auto-slideshow) ───────── */
const TrackerCard: React.FC<{ exp?: Experience; idx: number; count: number; playing: boolean; setPlaying: (p: boolean) => void; next: () => void; prev: () => void }> =
  ({ exp, idx, count, playing, setPlaying, next, prev }) => {
    const { lang, t } = useLang();
    // Geser kiri = berikutnya, geser kanan = sebelumnya (layar sentuh). Gerakan vertikal tetap menggulir halaman.
    const touch = useRef<{ x: number; y: number } | null>(null);
    const onTouchStart = (e: React.TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const onTouchEnd = (e: React.TouchEvent) => {
      const s = touch.current; touch.current = null;
      if (!s) return;
      const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      setPlaying(false);
      if (dx < 0) next(); else prev();
    };
    if (!exp) return <div className="card b-tracker"><div className="empty">{t('Belum ada pengalaman', 'No experience yet')}</div></div>;
    const m = monthsOf(exp.start, exp.end);
    const desc = lines(pick(exp.desc, lang));
    return (
      <div className="card b-tracker" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="card-head">
          <h2 className="h-card">{t('Deskripsi Kerja', 'Job Description')}</h2>
          <CardLink to={`/pengalaman#${exp.id}`} label={t('Buka detail', 'Open details')} />
        </div>
        <div className="dur-box" key={`${exp.id}-${idx}`}>
          <div className="dur-top">
            <span className="dur-1">{fmtDuration(m, lang, true)}</span>
            <Logo key={exp.id} src={exp.logoUrl} alt={exp.company} />
          </div>
          <span className="dur-2">{pick(exp.position, lang)}</span>
          <span className="dur-3"><span>{exp.company}</span><span>{fmtPeriod(exp.start, exp.end, lang)}</span><span>{exp.type || ' '}</span></span>
          <div className="slide-prog" aria-hidden="true">
            <span key={`${exp.id}-${idx}`} style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: playing ? 'running' : 'paused' }}
              onAnimationEnd={() => playing && next()} />
          </div>
        </div>
        {desc.length ? <ul className="job-desc" tabIndex={0} aria-label={t('Daftar deskripsi kerja (dapat digulir)', 'Job description list (scrollable)')}>{desc.map((d, i) => <li key={i}>{d.text}</li>)}</ul>
          : <p className="job-desc faint">{t('Deskripsi belum diisi.', 'No description yet.')}</p>}
        <div className="row between mt-16">
          <div className="row gap-8">
            <button className={`icon-btn ${playing ? '' : 'dark'}`} onClick={() => setPlaying(true)} aria-label="Play"><Icon name="play" /></button>
            <button className={`icon-btn ${playing ? 'dark' : ''}`} onClick={() => setPlaying(false)} aria-label="Pause"><Icon name="pause" /></button>
          </div>
          <span className="xs faint center">{idx + 1}/{count}<span className="touch-hint"><br />‹ {t('geser', 'swipe')} ›</span></span>
          <button className="icon-btn dark" onClick={next} aria-label={t('Berikutnya', 'Next')}><Icon name="next" /></button>
        </div>
      </div>
    );
  };

/* ───────── Onboarding → bar Usia (tahun lahir → ∞), terus mengisi tapi tak pernah penuh ───────── */
const AgeCard: React.FC = () => {
  const { content } = useContent();
  const { t } = useLang();
  const by = content.profile.birthYear;
  const age = ageOf(by, content.profile.birthDate);
  const now = new Date().getFullYear();
  const fillRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = isLite();
    const p0 = 18; const tau = 9000; // mendekati 100% secara asimtotik
    const t0 = performance.now(); let raf = 0; let to = 0;
    const tick = () => {
      const tm = performance.now();
      const p = reduce ? 72 : 100 - (100 - p0) * Math.exp(-(tm - t0) / tau);
      const shown = Math.min(p, 99.4);
      // transform (bukan width) → di-composite GPU, tanpa hitung ulang layout
      if (fillRef.current) fillRef.current.style.transform = `translateX(${shown - 100}%)`;
      if (pctRef.current) pctRef.current.textContent = `${shown.toFixed(1)}%`;
      if (reduce) return;
      // HP: 4x per detik + transisi CSS (tetap mulus, jauh lebih hemat CPU) — desktop: tiap frame
      if (lite) to = window.setTimeout(tick, 250); else raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); clearTimeout(to); };
  }, []);

  return (
    <div className="card b-onboard">
      <div className="card-head" style={{ alignItems: 'center' }}>
        <h2 className="h-card">{t('Usia', 'Age')}</h2>
        <span className="num-lg">{age || '—'}<span style={{ fontSize: '1rem' }}> {t('tahun', 'years')}</span></span>
      </div>
      <div className="age-labels" style={{ '--split': '1fr' }}>
        <span>{by || '—'}</span><span style={{ textAlign: 'center' }}>{now}</span><span>∞</span>
      </div>
      <div className="age-track">
        <div className="age-rest" />
        <div ref={fillRef} className="age-bar" style={{ transform: 'translateX(-82%)', transition: isLite() ? 'transform 0.25s linear' : undefined }} />
        <span className="age-label">{t('Hidup', 'Life')}</span>
      </div>
      <div className="row between mt-8 xs muted">
        <span>{t('Terus bertumbuh', 'Always growing')}</span>
        <span ref={pctRef} style={{ fontVariantNumeric: 'tabular-nums' }}>18%</span>
      </div>
      <p className="xs faint mt-16">{t('Batang ini terus terisi tapi tak akan pernah penuh, belajar tidak punya garis akhir.', 'This bar keeps filling but never completes, learning has no finish line.')}</p>
    </div>
  );
};

/* ───────── Pencapaian: angka-angka yang menjual (pengganti kartu Usia, bisa diatur di CMS) ───────── */
/** Gulir otomatis pelan ke atas (kredit film). Kursor / sentuh / fokus = berhenti; roda mouse & geser jari = gulir manual
 *  naik-turun untuk melihat yang sudah lewat. Isi digandakan → posisi dibungkus agar putaran tak pernah habis. */
const useCreditRoll = (count: number) => {
  const ref = useRef<HTMLDivElement>(null);
  // Jumlah salinan daftar: cukup untuk mengisi kartu + satu cadangan, agar daftar pendek pun tetap bisa bergulir terus
  const [reps, setReps] = useState(2);
  useEffect(() => {
    const el = ref.current; if (!el || !count) return;
    const one = () => (el.firstElementChild as HTMLElement | null)?.offsetHeight || 0;
    const need = () => (one() ? Math.max(2, Math.ceil(el.clientHeight / one()) + 1) : 2);
    if (need() !== reps) { setReps(need()); return; }
    // Ukur ulang saat kartu berubah ukuran (kartu dimuat bertahap / layar diputar)
    const ro = new ResizeObserver(() => { if (need() !== reps) setReps(need()); });
    ro.observe(el);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let pos = 0, last = 0, raf = 0, hold = false, resumeAt = 0;
    const half = one; // satu putaran = tinggi satu salinan daftar
    const wrap = () => { // tetap di salinan pertama: atas ↔ bawah menyambung mulus
      const h = half(); if (reduce || !h || el.scrollHeight - el.clientHeight < h) return;
      if (el.scrollTop > h) el.scrollTop -= h; else if (el.scrollTop < 1) el.scrollTop += h - 1;
    };
    const onScroll = () => { wrap(); if (Math.abs(el.scrollTop - pos) > 1) pos = el.scrollTop; }; // gulir manual
    const pause = () => { hold = true; };
    const resume = (ms = 0) => { hold = false; resumeAt = performance.now() + ms; };
    const onLeave = () => resume(); const onTouchEnd = () => resume(2500);
    const tick = (now: number) => {
      const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
      if (!hold && now >= resumeAt && document.visibilityState === 'visible') {
        const h = half();
        pos += (h / (count * 4.5)) * dt; // 4,5 detik per baris
        if (pos >= h) pos -= h;
        el.scrollTop = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('mouseenter', pause); el.addEventListener('mouseleave', onLeave);
    el.addEventListener('focusin', pause); el.addEventListener('focusout', onLeave);
    el.addEventListener('touchstart', pause, { passive: true }); el.addEventListener('touchend', onTouchEnd, { passive: true });
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('mouseenter', pause); el.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('focusin', pause); el.removeEventListener('focusout', onLeave);
      el.removeEventListener('touchstart', pause); el.removeEventListener('touchend', onTouchEnd);
    };
  }, [count, reps]);
  return { ref, reps };
};

const AchievementsCard: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const list = content.achievements;
  const { ref: roll, reps } = useCreditRoll(list.length);
  const item = (a: typeof list[number], dup?: boolean) => {
    const [role, company] = (a.job || '').split(/\s+·\s+/); // "Posisi · Perusahaan" → dua baris
    return (
      <div className="ach-item" key={(dup ? 'b' : 'a') + a.id}>
        <span className="ach-l">{pick(a.label, lang)}</span>
        <span className="ach-v">{a.value}</span>
        {a.job && <span className="ach-job"><b>{role}</b>{company && <span>{company}</span>}</span>}
      </div>
    );
  };
  return (
    <div className="card b-onboard">
      <div className="card-head" style={{ alignItems: 'center' }}>
        <h2 className="h-card">{t('Pernah Menangani', 'Previously Handled')}</h2>
        <CardLink to="/pengalaman" label={t('Lihat pengalaman', 'See experience')} />
      </div>
      {list.length === 0 ? <p className="xs faint">{t('Tambahkan pencapaian di CMS → Profil.', 'Add highlights in CMS → Profile.')}</p> : (
        <div className="ach-roll" ref={roll} tabIndex={0} aria-label={t('Daftar yang pernah ditangani', 'Previously handled list')}>
          <div className="ach-list">{list.map(a => item(a))}</div>
          {Array.from({ length: reps - 1 }, (_, k) => <div key={k} className="ach-list ach-dup" aria-hidden="true">{list.map(a => item(a, true))}</div>)}
        </div>
      )}
    </div>
  );
};

/* ───────── Accordion biodata + pendidikan ───────── */
const Acc: React.FC<{ title: string; open: boolean; onToggle: () => void; children: React.ReactNode }> = ({ title, open, onToggle, children }) => (
  <div className={`acc ${open ? 'open' : ''}`}>
    <button onClick={onToggle} aria-expanded={open}>{title}<Icon name="chevron" /></button>
    {open && <div className="acc-body">{children}</div>}
  </div>
);

const BioCard: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const [open, setOpen] = useState<string>('edu');
  const p = content.profile;
  const ed = content.education.items[0];
  const trainings = content.certificates.filter(c => c.category === 'training');
  const tog = (k: string) => setOpen(o => (o === k ? '' : k));
  return (
    <div className="card b-bio">
      <Acc title={t('Biodata Pribadi', 'Personal Details')} open={open === 'bio'} onToggle={() => tog('bio')}>
        <dl className="kv">
          <dt>{t('Nama', 'Name')}</dt><dd>{p.name}</dd>
          {p.showBirthDate ? <><dt>{t('Tempat, tgl lahir', 'Born')}</dt><dd>{[p.birthPlace, p.birthDate || p.birthYear].filter(Boolean).join(', ')}</dd>
          <dt>{t('Jenis kelamin', 'Gender')}</dt><dd>{pick(p.gender, lang)}</dd></> : <><dt>{t('Asal', 'From')}</dt><dd>{p.birthPlace}</dd></>}
          <dt>{t('Kewarganegaraan', 'Nationality')}</dt><dd>{pick(p.nationality, lang)}</dd>
          <dt>{t('Domisili', 'Location')}</dt><dd>{p.location}</dd>
        </dl>
        <Link to="/profil" className="pill sm mt-16">{t('Profil lengkap', 'Full profile')} <Icon name="arrow" size={13} /></Link>
      </Acc>
      <Acc title={t('Pendidikan', 'Education')} open={open === 'edu'} onToggle={() => tog('edu')}>
        {ed ? (
          <Link to="/pendidikan" className="row gap-12" style={{ textDecoration: 'none' }}>
            <div className="logo-box" style={{ width: 56, height: 44, flexBasis: 56, borderRadius: 10 }}><Icon name="cap" size={22} /></div>
            <div className="grow">
              <div className="small" style={{ fontWeight: 500 }}>{pick(ed.level, lang)} {pick(ed.major, lang)}</div>
              <div className="xs muted">{ed.school}</div>
              <div className="xs faint">{ed.gpa ? `IPK ${ed.gpa}` : ''}{pick(ed.note, lang) ? ` · ${pick(ed.note, lang)}` : ''}</div>
            </div>
            <Icon name="right" />
          </Link>
        ) : <span className="xs faint">—</span>}
      </Acc>
      <Acc title={t('Kontak', 'Contact')} open={open === 'contact'} onToggle={() => tog('contact')}>
        <dl className="kv">
          <dt>Email</dt><dd><a href={mailLink(p.email)}>{p.email}</a></dd>
          <dt>{t('Telepon', 'Phone')}</dt><dd>{p.phone}</dd>
          <dt>Web</dt><dd>{p.website}</dd>
        </dl>
      </Acc>
      <Acc title={t('Hobi', 'Hobbies')} open={open === 'hobby'} onToggle={() => tog('hobby')}>
        <div className="row wrap gap-8">{p.hobbies.map((h, i) => <span key={i} className="chip">{pick(h, lang)}</span>)}</div>
      </Acc>
      {content.organizations.length > 0 && (
        <Acc title={t('Pengalaman Organisasi', 'Organization Experience')} open={open === 'org'} onToggle={() => tog('org')}>
          <div className="stack gap-12">
            {content.organizations.map(o => (
              <div key={o.id}>
                <div className="small" style={{ fontWeight: 500 }}>{pick(o.role, lang)}</div>
                <div className="xs muted">{pick(o.name, lang)}{o.period ? ` · ${fmtRange(o.period, lang)}` : ''}</div>
                <ul className="bullets mt-8">{o.points.map((x, i) => <li key={i}>{pick(x, lang)}</li>)}</ul>
              </div>
            ))}
          </div>
        </Acc>
      )}
      {trainings.length > 0 && (
        <Acc title={t('Pelatihan', 'Training')} open={open === 'train'} onToggle={() => tog('train')}>
          <div className="stack gap-12">
            {trainings.map(c => (
              <div key={c.id}>
                <div className="small" style={{ fontWeight: 500 }}>{pick(c.name, lang)}</div>
                <div className="xs muted">{t('Lembaga pelaksana', 'Organizer')}: {c.issuer.split('—')[0].trim()}</div>
                <div className="xs faint">{fmtRange(c.year, lang)}</div>
              </div>
            ))}
          </div>
        </Acc>
      )}
    </div>
  );
};

/* ───────── Schedule → Summary (tampilan ala kalender) ───────── */
const SummaryCard: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const hard = content.skills.filter(s => s.category === 'hard').sort((a, b) => b.level - a.level).slice(0, 4);
  const soft = content.skills.filter(s => s.category === 'soft').sort((a, b) => b.level - a.level).slice(0, 4);
  return (
    <div className="card b-summary">
      <div className="sum-head">
        <Link to="/profil" className="pill white sm">{t('Profil', 'Profile')}</Link>
        <h2 className="h-card">{t('Ringkasan', 'Summary')}</h2>
        <Link to="/keahlian" className="pill white sm">{t('Keahlian', 'Skills')}</Link>
      </div>
      <div className="sum-grid">
        <div className="time">{t('Profil', 'Profile')}</div>
        <div className="lane"><p className="small muted" style={{ lineHeight: 1.7 }}>{pick(content.profile.summary, lang)}</p></div>
        <div className="time">Hard skill</div>
        <div className="lane">
          {hard.map((s, i) => (
            <Link key={s.id} to="/keahlian" className={`event ${i === 0 ? 'dark' : ''}`} style={{ textDecoration: 'none' }}>
              {pick(s.name, lang)}
            </Link>
          ))}
        </div>
        <div className="time">Soft skill</div>
        <div className="lane">
          {soft.map((s, i) => (
            <Link key={s.id} to="/keahlian" className={`event ${i === 1 ? 'dark' : ''}`} style={{ textDecoration: 'none' }}>
              {pick(s.name, lang)}
            </Link>
          ))}
        </div>
        <div className="time">Tools</div>
        <div className="lane">{content.tools.slice(0, 6).map(tl => <span key={tl.id} className="chip">{tl.name}</span>)}</div>
      </div>
    </div>
  );
};

/* ───────── Sertifikat, Lisensi & Surat Pengalaman Kerja: pita emas + panah, satu kartu per dokumen ───────── */
type DocSlide = { kind: 'license' | 'cert'; c: Certificate } | { kind: 'ref'; r: Reference };
const CertsCard: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  const slides: DocSlide[] = [
    ...content.certificates.map(c => ({ kind: c.category === 'license' ? 'license' as const : 'cert' as const, c })),
    ...content.references.map(r => ({ kind: 'ref' as const, r })),
  ];
  const [i, setI] = useState(0);
  const [doc, setDoc] = useState<{ name: string; sub: string; imageUrl?: string; imageUrl2?: string; file: string } | null>(null);
  const [hold, setHold] = useState(false); // berhenti saat disentuh kursor / fokus keyboard
  const [pull, setPull] = useState(false); // animasi dokumen ditarik ke atas sebelum pop-up
  const n = slides.length;
  // ganti kartu otomatis tiap 3 detik; tidak jalan saat dokumen dibuka atau pengguna minta gerak dikurangi
  useEffect(() => {
    if (n < 2 || hold || pull || doc || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI(x => (x + 1) % n), 3000);
    return () => window.clearInterval(id);
  }, [n, hold, pull, doc]);
  // logo penerbit (bila diupload) menggantikan ikon garis di ikon bulat
  const ico = (logo: string | undefined, icon: string) => logo ? <img src={cld(logo, 96)} alt="" className="ico-logo" decoding="async" /> : <Icon name={icon} size={17} />;
  // logo SKK: upload sendiri, kalau kosong pakai logo pengalaman kerja yang menautkan surat ini / perusahaan yang sama
  const refLogo = (r: Reference) => r.issuerLogo || content.experience.find(e => e.refId === r.id)?.logoUrl
    || content.experience.find(e => e.logoUrl && e.company.trim().toLowerCase() === r.company.trim().toLowerCase())?.logoUrl;
  if (!slides.length) return null;
  const cur = slides[Math.min(i, slides.length - 1)];
  const curDoc = cur.kind === 'ref'
    ? { name: t('Surat Pengalaman Kerja', 'Work Experience Letter'), sub: `${pick(cur.r.note, lang)} · ${cur.r.company}`, imageUrl: cur.r.imageUrl, imageUrl2: cur.r.imageUrl2, file: 'surat-pengalaman-kerja' }
    : { name: pick(cur.c.name, lang), sub: `${cur.c.issuer} · ${fmtRange(cur.c.year, lang)}`, imageUrl: cur.c.imageUrl, imageUrl2: cur.c.imageUrl2, file: 'sertifikat' };
  const openDoc = () => {
    if (pull) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setDoc(curDoc); return; }
    setPull(true);
    window.setTimeout(() => { setDoc(curDoc); setPull(false); }, 420);
  };
  const go = (d: number) => setI(x => (x + d + slides.length) % slides.length);
  const title = cur.kind === 'license' ? t('Lisensi', 'License') : cur.kind === 'cert' ? t('Sertifikat', 'Certificate') : t('Surat Pengalaman Kerja', 'Work Experience Letter');
  return (
    <div className="doc-deck" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="gold-ribbon">
        <button type="button" className="rib-btn" onClick={() => go(-1)} aria-label={t('Sebelumnya', 'Previous')} disabled={slides.length < 2}><Icon name="left" size={16} /></button>
        <div className="rib-title" aria-live={hold ? 'polite' : 'off'}>{title}<span className="rib-count">{Math.min(i, slides.length - 1) + 1}/{slides.length}</span></div>
        <button type="button" className="rib-btn" onClick={() => go(1)} aria-label={t('Berikutnya', 'Next')} disabled={slides.length < 2}><Icon name="right" size={16} /></button>
      </div>
      <div className="cross-stack" data-dir={i % 2}>
      <div key={i} className="card dark deck-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div className="task-list">
          {cur.kind === 'ref' ? (
            <div className="task top">
              <span className="ico" aria-hidden="true">{ico(refLogo(cur.r), 'briefcase')}</span>
              <span className="grow">
                {/* nomor surat (mengandung "/") jangan dipotong di tanda "-" */}
                <span className="t" style={{ display: 'block' }}>{pick(cur.r.note, lang).split(/(\S*\/\S*)/).map((s, k) => k % 2 ? <span key={k} style={{ whiteSpace: 'nowrap' }}>{s}</span> : s)}</span>
                <span className="s">{cur.r.company} · {cur.r.name}, {pick(cur.r.role, lang)}</span>
              </span>
              <span className="check" title={t('Terverifikasi', 'Verified')}><Icon name="check" size={12} /></span>
            </div>
          ) : null}
          {cur.kind === 'ref' ? null : (<>
            <Link to={`/sertifikat#${cur.c.id}`} className="task top">
              <span className="ico" aria-hidden="true">{ico(cur.c.issuerLogo, cur.kind === 'license' ? 'award' : cur.c.category === 'training' ? 'cap' : 'check')}</span>
              <span className="grow">
                <span className="t" style={{ display: 'block' }}>{pick(cur.c.name, lang)}</span>
                <span className="s">{cur.c.issuer.split('—')[0].trim()} · {fmtRange(cur.c.year, lang)}</span>
              </span>
              <span className="check" title={t('Lulus', 'Passed')}><Icon name="check" size={12} /></span>
            </Link>
            {/* Unit kompetensi (mis. 4 materi pelatihan CHRG) sebagai sub-daftar; kode unit disembunyikan agar ringkas */}
            {(cur.c.units || []).length > 0 && (
              <ul className="cert-units">
                {cur.c.units.map((u, k) => <li key={k}>{pick(u, lang).split(' (M.')[0]}</li>)}
              </ul>
            )}
          </>)}
        </div>
        {/* Halaman pertama dokumen mengintip dari bawah kartu; diklik → ditarik ke atas lalu tampil penuh sebagai pop-up */}
        <button type="button" className={`doc-peek ${pull ? 'pull' : ''}`} onClick={openDoc} aria-label={`${t('Lihat dokumen', 'View document')}: ${curDoc.name}`}>
          <span className="doc-paper">
            {curDoc.imageUrl
              ? <img src={cld(curDoc.imageUrl, 640)} alt="" loading="lazy" decoding="async" />
              : <span className="doc-blank">{t('Dokumen belum diunggah', 'Document not uploaded yet')}</span>}
          </span>
          <span className="doc-peek-tag"><Icon name="eye" size={12} /> {t('Ketuk untuk lihat', 'Tap to view')}</span>
        </button>
        <Link to={cur.kind === 'ref' ? '/profil' : '/sertifikat'} className="pill sm mt-16" style={{ borderColor: 'var(--ink-2)', color: 'var(--on-ink)' }}>
          {t('Lihat semua', 'View all')} <Icon name="arrow" size={13} />
        </Link>
      </div>
      </div>
      <Modal open={!!doc} onClose={() => setDoc(null)} label={doc ? doc.name : ''}>
        {doc && (<>
          {doc.imageUrl
            ? <img src={doc.imageUrl} alt={`${doc.name}${doc.imageUrl2 ? ` (${t('depan', 'front')})` : ''}`} decoding="async" style={{ width: '100%', borderRadius: 16 }} />
            : <div className="empty">{t('Dokumen belum diunggah. Tambahkan lewat CMS.', 'Document not uploaded yet. Add it in the CMS.')}</div>}
          {doc.imageUrl2 && <img src={doc.imageUrl2} alt={`${doc.name} (${t('belakang', 'back')})`} loading="lazy" decoding="async" style={{ width: '100%', borderRadius: 16, marginTop: 12 }} />}
          <h2 className="h-2 mt-16">{doc.name}</h2>
          <p className="muted">{doc.sub}</p>
          {doc.imageUrl && (
            <div className="row wrap gap-8 mt-16">
              <button type="button" className="pill dark" onClick={() => downloadUrl(doc.imageUrl as string, `${doc.file}-depan.jpg`)}><Icon name="download" size={15} />{doc.imageUrl2 ? t('Unduh halaman depan', 'Download front page') : t('Unduh dokumen', 'Download document')}</button>
              {doc.imageUrl2 && <button type="button" className="pill dark" onClick={() => downloadUrl(doc.imageUrl2 as string, `${doc.file}-belakang.jpg`)}><Icon name="download" size={15} />{t('Unduh halaman belakang', 'Download back page')}</button>}
            </div>
          )}
        </>)}
      </Modal>
    </div>
  );
};

/* ───────── Slideshow portofolio: kartu (gambar header + deskripsi singkat) bergerak ke samping, berhenti saat disentuh ───────── */
const FolioCard: React.FC = () => {
  const { items, loading } = usePortfolio();
  const { t } = useLang();
  const list = items.slice().sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order).slice(0, 10);
  // Pita digandakan agar putaran mulus tanpa lompatan
  const loop = list.length > 1 ? [...list, ...list] : list;
  return (
    <Reveal className="card b-folio no-tilt" style={{ marginBottom: 'clamp(16px,2.4vw,28px)' }}>
      <div className="card-head">
        <div><h2 className="h-card">{t('Portofolio', 'Portfolio')}</h2>
          <div className="xs faint">{list.length ? `${items.length} ${t('proyek', 'projects')}` : t('Kumpulan karya & proyek', 'Selected work & projects')}</div></div>
        <CardLink to="/portofolio" label={t('Lihat semua', 'See all')} />
      </div>
      {loading ? <div className="skeleton" style={{ height: 260 }} />
        : list.length === 0 ? <div className="empty">{t('Proyek segera ditambahkan.', 'Projects coming soon.')}</div>
        : (
          <div className="folio-view">
            <div className="folio-track" style={{ animationDuration: `${Math.max(24, list.length * 7)}s`, animationName: list.length > 1 ? undefined : 'none' }}>
              {loop.map((p, i) => (
                <Link key={`${p.id}-${i}`} to={`/portofolio/${p.slug || p.id}`} className="folio-slide" aria-hidden={i >= list.length || undefined} tabIndex={i >= list.length ? -1 : undefined}>
                  <div className="folio-img"><FolioCover item={p} className="folio-cover" alt={i < list.length ? p.title : ''} /></div>
                  <div className="folio-body">
                    <span className="folio-meta">{[p.category, p.year].filter(Boolean).join(' · ')}</span>
                    <span className="folio-title">{p.title}</span>
                    {(p.description || p.subtitle) && <span className="folio-desc">{p.description || p.subtitle}</span>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
    </Reveal>
  );
};

const Home: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  // Urut kronologis (lama → baru) untuk grafik, mulai slideshow dari yang terbaru.
  const exps = useMemo(() => [...content.experience].sort((a, b) => (a.start || '').localeCompare(b.start || '')), [content.experience]);
  const [idx, setIdx] = useState(Math.max(0, exps.length - 1));
  const [playing, setPlaying] = useState(true);
  useEffect(() => { if (idx >= exps.length) setIdx(Math.max(0, exps.length - 1)); }, [exps.length, idx]);
  const next = () => setIdx(i => (exps.length ? (i + 1) % exps.length : 0));
  const prev = () => setIdx(i => (exps.length ? (i - 1 + exps.length) % exps.length : 0));

  useEffect(() => { document.title = `${content.profile.name} | ${pick(content.profile.title, lang)}`; }, [content.profile, lang]);

  return (
    <main id="main" tabIndex={-1} className="shell page-in">
      <div className="frame">
        <DashTop />
        <div className="bento">
          {/* Mode HP: kartu dimuat bergiliran sesuai urutan ini */}
          <Staged className="b-photo" minHeight={340} eager><PhotoCard /></Staged>
          <Staged className="b-progress" minHeight={300}><ProgressCard exps={exps} idx={idx} onPick={i => { setIdx(i); setPlaying(false); }} /></Staged>
          <Staged className="b-tracker" minHeight={420}><TrackerCard exp={exps[idx]} idx={idx} count={exps.length} playing={playing} setPlaying={setPlaying} next={next} prev={prev} /></Staged>
          <Staged className="b-onboard" minHeight={240}>{content.profile.showAgeCard ? <AgeCard /> : <AchievementsCard />}</Staged>
          <Staged className="b-bio" minHeight={220}><BioCard /></Staged>
          <Staged className="b-summary" minHeight={360}><SummaryCard /></Staged>
          <Staged className="b-certs" minHeight={420}><CertsCard /></Staged>
        </div>
      </div>

      <FolioCard />

      <Reveal className="card dark row wrap between gap-16" style={{ padding: 'clamp(20px,3vw,32px)' }}>
        <div style={{ maxWidth: 560 }}>
          <span className="chip yellow mb-8">{pick(content.contact.availability, lang)}</span>
          <h2 className="h-2 mt-8">{pick(content.contact.headline, lang)}</h2>
          <p className="muted mt-8">{pick(content.contact.sub, lang)}</p>
        </div>
        <div className="row wrap gap-8">
          <a className="pill yellow lg" href={waLink(content, lang)} target="_blank" rel="noreferrer"><Icon name="chat" />{t('Chat WhatsApp', 'Chat on WhatsApp')}</a>
          <Link className="pill lg" to="/kontak" style={{ borderColor: 'var(--ink-2)', color: 'var(--on-ink)' }}><Icon name="mail" />{t('Kontak', 'Contact')}</Link>
          <CvDownloadButton className="pill lg" label={t('Unduh CV', 'Download CV')} style={{ borderColor: 'var(--ink-2)', color: 'var(--on-ink)' }} />
        </div>
      </Reveal>
    </main>
  );
};

export default Home;
