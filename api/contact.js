// Vercel Serverless Function — endpoint Form Kontak Terintegrasi.
// POST { name, email?, topic?, message, website? }
// Mendukung satu atau lebih penyedia via Environment Variable di Vercel:
// - RESEND_API_KEY (+ opsional CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL)
// - FORMSPREE_ENDPOINT (mis. https://formspree.io/f/xxxxxxx)
// - CONTACT_WEBHOOK_URL (Discord / Slack / n8n / Make / Webhook WhatsApp)
// Bila belum ada env yang dipasang -> 501 { unconfigured: true } agar klien tetap aman fallback ke WhatsApp / Email.

const DEFAULT_TO_EMAIL = 'mahfudfebry@hikimori.web.id';
const DEFAULT_FROM_EMAIL = 'Portofolio Hikimori <onboarding@resend.dev>';

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const parseBody = (req) => {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
};

async function sendViaResend({ name, email, topic, message }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const subject = `[Portofolio] ${topic || 'Pesan Baru'} — dari ${name}`;
  const text = [
    `Nama: ${name}`,
    email ? `Email: ${email}` : null,
    topic ? `Topik: ${topic}` : null,
    '',
    message,
  ].filter((x) => x !== null).join('\n');

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;line-height:1.6;color:#111">
      <h2 style="margin:0 0 12px">Pesan Baru dari Portofolio</h2>
      <p style="margin:0 0 8px"><b>Nama:</b> ${escapeHtml(name)}</p>
      ${email ? `<p style="margin:0 0 8px"><b>Email:</b> ${escapeHtml(email)}</p>` : ''}
      ${topic ? `<p style="margin:0 0 8px"><b>Topik:</b> ${escapeHtml(topic)}</p>` : ''}
      <hr style="border:none;border-top:1px solid #e5e5e5;margin:16px 0" />
      <p style="white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>
    </div>
  `;

  const payload = {
    from,
    to: [to],
    subject,
    text,
    html,
    ...(email ? { reply_to: email } : {}),
  };

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return r.ok ? 'resend' : false;
}

async function sendViaFormspree({ name, email, topic, message }) {
  const endpoint = process.env.FORMSPREE_ENDPOINT;
  if (!endpoint) return null;
  const r = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, topic, message }),
  });
  return r.ok ? 'formspree' : false;
}

async function sendViaWebhook({ name, email, topic, message }) {
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) return null;
  const summary = [
    `📩 **Pesan Baru dari Portofolio**`,
    `**Nama:** ${name}`,
    email ? `**Email:** ${email}` : null,
    topic ? `**Topik:** ${topic}` : null,
    '',
    message,
  ].filter((x) => x !== null).join('\n');

  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: summary, // Discord
      text: summary,    // Slack
      source: 'hikimori-portfolio',
      name,
      email,
      topic,
      message,
    }),
  });
  return r.ok ? 'webhook' : false;
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const body = parseBody(req);
  // Honeypot anti-spam: bila field tersembunyi terisi bot, balas 200 diam-diam
  if (String(body.website || '').trim()) {
    return res.status(200).json({ ok: true, channels: [] });
  }

  const name = String(body.name || '').trim().slice(0, 120);
  const email = String(body.email || '').trim().slice(0, 160);
  const topic = String(body.topic || '').trim().slice(0, 120);
  const message = String(body.message || '').trim().slice(0, 4000);

  if (!name || !message) {
    return res.status(400).json({ ok: false, error: 'Nama dan pesan wajib diisi.' });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Format email tidak valid.' });
  }

  const hasProvider = Boolean(
    process.env.RESEND_API_KEY ||
    process.env.FORMSPREE_ENDPOINT ||
    process.env.CONTACT_WEBHOOK_URL
  );
  if (!hasProvider) {
    return res.status(501).json({
      ok: false,
      unconfigured: true,
      error: 'Layanan kirim langsung belum dikonfigurasi di server.',
    });
  }

  const data = { name, email, topic, message };
  const results = await Promise.all([
    sendViaResend(data).catch(() => false),
    sendViaFormspree(data).catch(() => false),
    sendViaWebhook(data).catch(() => false),
  ]);

  const channels = results.filter((r) => typeof r === 'string');
  if (channels.length === 0) {
    return res.status(502).json({ ok: false, error: 'Gagal meneruskan pesan. Silakan coba WhatsApp atau Email.' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, channels });
}

module.exports = handler;
