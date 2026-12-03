// src/pages/ContactPage.tsx — /kontak : info kontak + form terintegrasi API (/api/contact)
// dengan cadangan instan WhatsApp / aplikasi email agar pesan pengunjung selalu sampai.
import React, { useState } from 'react';
import { useContent } from '../content/ContentContext';
import { useLang } from '../contexts/LanguageContext';
import { Icon, PageHero, useTitle } from '../components/ui';
import { pick } from '../content/derive';
import { mailLink } from '../utils/mailLink';
import { trackEvent } from '../utils/track';

const ContactPage: React.FC = () => {
  const { content } = useContent();
  const { lang, t } = useLang();
  useTitle(`${t('Kontak', 'Contact')} — ${content.profile.name}`);
  const p = content.profile;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [msg, setMsg] = useState('');
  const [website, setWebsite] = useState(''); // honeypot anti-spam
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ kind: 'idle' | 'success' | 'fallback' | 'error'; text?: string }>({ kind: 'idle' });
  const topics = [t('Peluang kerja', 'Job opportunity'), t('Kolaborasi proyek', 'Project collaboration'), ...content.services.map(s => pick(s.title, lang))];
  // Isi pesan rapi: salam pembuka, isi (Enter pengunjung dipertahankan), topik, penutup + nama.
  // WhatsApp: *tebal* & _miring_; email: teks polos dengan pemisah baris CRLF (standar mailto, agar Gmail/Mail tidak menyatukan baris).
  const fullName = p.name.split(',')[0].trim();
  const compose = (wa: boolean) => {
    const b = (x: string) => (wa ? `*${x}*` : x);
    return [
      t('Hallo,', 'Hello,'),
      b(`${t('Bapak', 'Mr.')} ${fullName}`),
      '',
      msg.trim(),
      '',
      ...(topic ? [`${b(t('Topik:', 'Topic:'))} ${wa ? `_${topic}_` : topic}`, ''] : []),
      ...(email.trim() ? [`${b('Email:')} ${email.trim()}`, ''] : []),
      t('Salam,', 'Regards,'),
      b(name.trim()),
    ].join('\n');
  };
  const validEmail = !email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const valid = name.trim().length > 0 && msg.trim().length > 0 && validEmail;
  const [tried, setTried] = useState(false); // tampilkan pesan bila tombol diklik sebelum form lengkap
  const waHref = `https://wa.me/${p.whatsapp}?text=${encodeURIComponent(compose(true))}`;
  const mailHref = mailLink(p.email, `?subject=${encodeURIComponent(topic || t('Halo dari portofolio', 'Hello from your portfolio'))}&body=${encodeURIComponent(compose(false).replace(/\r?\n/g, '\r\n'))}`);
  // Tautan biasa (bukan window.open) agar Safari iOS tidak memblokir pembukaan WhatsApp / aplikasi email
  const guard = (e: React.MouseEvent) => { if (!valid) { e.preventDefault(); setTried(true); } };

  const submitDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) { setTried(true); return; }
    setSending(true);
    setStatus({ kind: 'idle' });
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: msg.trim(),
          website,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data?.ok) {
        trackEvent('Kontak', { via: 'DirectForm', from: '/kontak' });
        setStatus({
          kind: 'success',
          text: t('Pesan berhasil dikirim! Terima kasih sudah menghubungi.', 'Message sent! Thank you for reaching out.'),
        });
        setName('');
        setEmail('');
        setTopic('');
        setMsg('');
        setTried(false);
        return;
      }
      if (r.status === 501 || r.status === 404 || data?.unconfigured) {
        setStatus({
          kind: 'fallback',
          text: t('Pengiriman server belum aktif; silakan klik "Kirim via WhatsApp" atau "Kirim via Email" di bawah.', 'Direct server delivery is not active yet; please use "Send via WhatsApp" or "Send via Email" below.'),
        });
        return;
      }
      setStatus({
        kind: 'error',
        text: data?.error || t('Gagal mengirim pesan. Coba lewat WhatsApp atau Email.', 'Failed to send message. Try WhatsApp or Email instead.'),
      });
    } catch {
      setStatus({
        kind: 'fallback',
        text: t('Koneksi ke server gagal; silakan klik "Kirim via WhatsApp" atau "Kirim via Email" di bawah.', 'Could not reach server; please use "Send via WhatsApp" or "Send via Email" below.'),
      });
    } finally {
      setSending(false);
    }
  };

  const items = [
    { icon: 'mail', label: 'Email', value: p.email, href: mailLink(p.email) },
    { icon: 'chat', label: 'WhatsApp', value: p.phone, href: `https://wa.me/${p.whatsapp}` },
    { icon: 'map', label: t('Lokasi', 'Location'), value: p.location, href: `https://maps.google.com/?q=${encodeURIComponent(p.location)}` },
    p.socials.linkedin && { icon: 'linkedin', label: 'LinkedIn', value: p.socials.linkedin, href: `https://linkedin.com/in/${p.socials.linkedin}` },
  ].filter(Boolean) as { icon: string; label: string; value: string; href: string }[];

  return (
    <main id="main" tabIndex={-1} className="shell page-in">
      <div className="frame">
        <PageHero crumb={t('Kontak', 'Contact')} title={pick(content.contact.headline, lang)} lead={pick(content.contact.sub, lang)}
          aside={p.openToWork ? <span className="chip yellow">● {pick(content.contact.availability, lang)}</span> : undefined} />
        <div className="split">
          <div className="stack gap-12">
            {items.map(i => (
              <a key={i.label} href={i.href} target={i.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="card hoverable row gap-16" style={{ textDecoration: 'none' }}>
                <span className="icon-btn dark"><Icon name={i.icon} /></span>
                <div className="grow"><div className="xs muted">{i.label}</div><div style={{ wordBreak: 'break-word' }}>{i.value}</div></div>
                <Icon name="arrow" />
              </a>
            ))}
          </div>
          <form className="card stack gap-16" noValidate onSubmit={submitDirect}>
            <h2 className="h-card">{t('Kirim pesan', 'Send a message')}</h2>
            <label className="field"><span>{t('Nama kamu', 'Your name')}</span><input className="input" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required /></label>
            <label className="field"><span>{t('Email kamu (opsional)', 'Your email (optional)')}</span><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="nama@email.com" /></label>
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
              <label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></label>
            </div>
            <div className="field"><span>{t('Topik', 'Topic')}</span>
              <div className="row wrap gap-8">{topics.map(tp => <button type="button" key={tp} className={`pill sm ${topic === tp ? 'dark' : ''}`} onClick={() => setTopic(tp === topic ? '' : tp)}>{tp}</button>)}</div>
            </div>
            <label className="field"><span>{t('Pesan', 'Message')}</span><textarea className="input" rows={5} value={msg} onChange={e => setMsg(e.target.value)} required /></label>
            <div className="row wrap gap-8">
              <button type="submit" className="pill dark lg" disabled={sending}>
                <Icon name="arrow" />{sending ? t('Mengirim…', 'Sending…') : t('Kirim Langsung', 'Send Directly')}
              </button>
              <a className="pill lg" href={waHref} target="_blank" rel="noopener noreferrer" onClick={guard}><Icon name="chat" />{t('Kirim via WhatsApp', 'Send via WhatsApp')}</a>
              <a className="pill lg" href={mailHref} onClick={guard}><Icon name="mail" />{t('Kirim via Email', 'Send via Email')}</a>
            </div>
            {tried && !valid && <p className="xs" role="alert" style={{ color: '#d9480f' }}>{!validEmail ? t('Format email kurang tepat.', 'Invalid email format.') : t('Isi nama dan pesan dulu, ya.', 'Please fill in your name and message first.')}</p>}
            {status.kind === 'success' && <p className="xs" role="status" style={{ color: '#2b8a3e', fontWeight: 600 }}>{status.text}</p>}
            {(status.kind === 'error' || status.kind === 'fallback') && <p className="xs" role="alert" style={{ color: '#d9480f' }}>{status.text}</p>}
            <p className="xs faint">{t('Kirim langsung lewat situs atau buka di WhatsApp/aplikasi email kamu.', 'Send directly via the site or open in your WhatsApp/email app.')}</p>
          </form>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
