// Vercel serverless function. Receives the booking form and emails the
// details via Resend instead of the visitor's own mail client.
// Needs RESEND_API_KEY set in the Vercel project's environment variables.

const TO = 'hello@tuimedia.nz';
const FROM = 'Tui Media <noreply@tuimedia.nz>';

const FIELD_LABELS = {
  name: 'Name',
  business: 'Business',
  phone: 'Phone',
  email: 'Email',
  sell: 'What does your business do?',
  interest: 'Which package?',
  when: 'When do you want to start?',
  notes: 'Anything else?',
  // no longer asked; kept so a tab still holding an older form sends a readable email
  budget: "What's your monthly budget? (for content, not counting ad spend)",
  value: "What's a new customer worth to you?",
  spend: 'How much could you put into ads each month?',
  capacity: 'Could you take on more work right now?',
  decision: 'Who signs off on marketing?'
};
const FIELD_ORDER = ['name', 'business', 'phone', 'email', 'sell', 'budget', 'value', 'spend', 'capacity', 'decision', 'interest', 'when', 'notes'];

// `interest`, `phone` and the qualifying questions are required in the
// popup but not here, so a tab still holding an older version of the page
// can still send its enquiry.
const REQUIRED = ['name', 'business', 'email', 'sell', 'when'];

// The CRM files an enquiry as monthly (a retainer) only when `interest` is
// exactly "Monthly content", and it has no phone field. Every answer to
// "Which package?" is a monthly package, so the CRM copy says "Monthly
// content", and the package and phone go at the top of its notes. The email
// keeps the answers exactly as given.
function forCrm(data) {
  const out = { ...data };
  const interest = String(data.interest || '').trim();
  const extra = [];
  if (/package|not sure/i.test(interest)) {
    out.interest = 'Monthly content';
    extra.push(`Package: ${interest}`);
  }
  if (String(data.when || '').trim()) extra.push(`Start: ${String(data.when).trim()}`);
  if (String(data.phone || '').trim()) extra.push(`Phone: ${String(data.phone).trim()}`);
  if (extra.length) out.notes = [extra.join('\n'), String(data.notes || '').trim()].filter(Boolean).join('\n');
  delete out.phone;
  return out;
}

// Same checks as the form in js/enquiry.js: an email needs a dot and an ending
// after the @, and a phone has to be a New Zealand number or a full
// international one starting with +. Keep the two in step.
function emailOk(v) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(String(v).trim());
}
function phoneOk(v) {
  const d = String(v).replace(/[\s\-().]/g, '');
  return /^0[2-9]\d{6,9}$/.test(d) || /^\+?64[2-9]\d{6,9}$/.test(d) || /^\+[1-9]\d{7,14}$/.test(d);
}

// Spam. `website` is a field people never see (it is moved off screen), so
// anything in it came from a bot. `_t` is how long the page had been open
// when the form was sent; nobody fills it in under MIN_FILL_MS. Both get a
// 200 so the bot has nothing to learn from, and nothing is sent. Older tabs
// send no `_t` and are let through.
const MIN_FILL_MS = 2500;
function looksLikeSpam(data) {
  if (String(data.website || '').trim()) return true;
  const t = Number(data._t);
  return Number.isFinite(t) && t < MIN_FILL_MS;
}

// Abuse limits. Only the form's own fields are kept, each as a plain string
// cut to a sane length, so a script can't push huge bodies, nested objects or
// extra keys through to the email or the CRM. The caps are well past anything
// a person types; an answer over them gets a 400 and the form's email
// fallback.
const MAX_LEN = { name: 200, business: 200, email: 254, phone: 40, interest: 100, when: 100, sell: 1000, notes: 5000 };
const DEFAULT_MAX = 1000;
// Fields that go in the subject line or headers: no line breaks or control
// characters there.
const SINGLE_LINE = ['name', 'business', 'email', 'phone', 'interest', 'when'];

function cleanInput(raw) {
  const out = {};
  for (const f of FIELD_ORDER) {
    const v = raw[f];
    if (v === undefined || v === null) continue;
    if (typeof v !== 'string' && typeof v !== 'number') return { error: `Invalid field: ${f}` };
    let s = String(v);
    s = SINGLE_LINE.includes(f)
      ? s.replace(/[\u0000-\u001f\u007f]+/g, ' ')
      : s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
    if (s.length > (MAX_LEN[f] || DEFAULT_MAX)) return { error: `Too long: ${f}` };
    out[f] = s;
  }
  return { data: out };
}

// A browser on another site can't post enquiries through this one. Requests
// with no Origin (curl, older clients) are let through; the other checks
// still apply to them.
function originOk(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname;
    return host === 'tuimedia.nz' || host.endsWith('.tuimedia.nz')
      || (host.startsWith('tui-media-rebrand-website') && host.endsWith('.vercel.app'))
      || host === 'localhost' || host === '127.0.0.1';
  } catch (err) {
    return false;
  }
}

// A light per-address limit, so one source can't flood the inbox or use up
// the Resend sending quota. It lives in the function's memory, so it resets
// when Vercel starts a fresh instance; it slows a flood rather than stopping
// a determined one.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const hits = new Map();
function rateLimited(req) {
  const h = req.headers || {};
  const ip = String(h['x-real-ip'] || String(h['x-forwarded-for'] || '').split(',')[0] || '').trim();
  if (!ip) return false;
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, list] of hits) if (list[list.length - 1] < now - RATE_WINDOW_MS) hits.delete(k);
  }
  const list = (hits.get(ip) || []).filter((t) => t > now - RATE_WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > RATE_MAX;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// The notification email, styled to match the Tui Media CRM's own emails:
// navy ground, white wordmark, Bricolage Grotesque, muted labels with bright
// values, and pill buttons in the site's blue. Table layout and inline styles
// so it holds up in Gmail and Outlook.
const C = { bg: '#060D1A', card: '#0E1830', line: 'rgba(239, 242, 248, 0.13)', text: '#EFF2F8', muted: '#8996B2', faint: '#7A88A6', foot: '#5F6E8C', accent: '#6E9BF7', onAccent: '#0A1428' };

function enquiryEmail(data) {
  const v = (f) => escapeHtml(String(data[f] || '').trim());
  const name = v('name');
  const first = escapeHtml(String(data.name || '').trim().split(/\s+/)[0] || 'Someone');
  const business = v('business');
  const phoneRaw = String(data.phone || '').trim();
  const telHref = phoneRaw.replace(/[^\d+]/g, '');

  // The reply opens with a subject, so the lead can see straight away that
  // it is Tui Media answering their enquiry.
  const replySubject = `Your Tui Media enquiry${data.business ? ` for ${String(data.business).trim()}` : ''}`;
  const replyHref = `mailto:${v('email')}?subject=${encodeURIComponent(replySubject)}`;

  const summary = [v('interest'), data.when ? `starting ${escapeHtml(String(data.when).trim().toLowerCase())}` : '']
    .filter(Boolean).join(', ');

  const rows = FIELD_ORDER
    .filter((f) => String(data[f] || '').trim())
    .map((f, i) => {
      let value = escapeHtml(String(data[f]).trim()).replace(/\n/g, '<br>');
      if (f === 'email') value = `<a href="${replyHref}" style="color:${C.text};text-decoration:none;">${value}</a>`;
      if (f === 'phone') value = `<a href="tel:${telHref}" style="color:${C.text};text-decoration:none;">${value}</a>`;
      const top = i === 0 ? '' : `border-top:1px solid ${C.line};`;
      return `<tr><td style="${top}padding:14px 0;">`
        + `<p style="margin:0 0 4px;color:${C.faint};font-size:12px;line-height:1.4;letter-spacing:0.02em;">${escapeHtml(FIELD_LABELS[f])}</p>`
        + `<p style="margin:0;color:${C.text};font-size:15px;line-height:1.5;">${value}</p>`
        + `</td></tr>`;
    }).join('');

  const pill = (href, label, solid) => solid
    ? `<a href="${href}" style="display:inline-block;background:${C.accent};color:${C.onAccent};padding:13px 28px;border-radius:999px;text-decoration:none;font-weight:600;font-size:14px;letter-spacing:-0.01em;margin:0 10px 10px 0;">${label}</a>`
    : `<a href="${href}" style="display:inline-block;border:1px solid ${C.line};color:${C.text};padding:12px 26px;border-radius:999px;text-decoration:none;font-weight:600;font-size:14px;letter-spacing:-0.01em;margin:0 10px 10px 0;">${label}</a>`;
  const buttons = (telHref ? pill(`tel:${telHref}`, `Call ${first}`, true) : '')
    + (data.email ? pill(replyHref, 'Reply by email', !telHref) : '');

  return `<!DOCTYPE html>
<html lang="en" style="background:${C.bg};margin:0;padding:0;">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark only"><meta name="supported-color-schemes" content="dark only">
<style>
  @font-face { font-family: 'Bricolage Grotesque'; font-style: normal; font-weight: 200 800; font-display: swap; src: url(https://dashboard.tuimedia.nz/fonts/bricolage-grotesque-latin.woff2) format('woff2'); }
  :root { color-scheme: dark only; supported-color-schemes: dark only; }
  html, body { background:${C.bg} !important; margin:0 !important; padding:0 !important; }
  @media (prefers-color-scheme: light) { html, body, .email-bg { background:${C.bg} !important; } }
  @media (max-width: 600px) { .gutter { padding-left:22px !important; padding-right:22px !important; } .card-pad { padding:4px 20px !important; } }
</style>
</head>
<body bgcolor="${C.bg}" style="background:${C.bg};margin:0;padding:0;font-family:'Bricolage Grotesque','Helvetica Neue',Helvetica,Arial,sans-serif;color:${C.text};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" class="email-bg" style="background:${C.bg};width:100%;">
<tr><td align="center" style="padding:48px 0;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;margin:0 auto;">
  <tr><td class="gutter" style="padding:0 40px 36px;">
    <img src="https://dashboard.tuimedia.nz/Primary_White.png" alt="Tui Media" width="140" height="29" style="display:block;border:0;outline:none;">
  </td></tr>
  <tr><td class="gutter" style="padding:0 40px;">
    <p style="margin:0 0 12px;color:${C.accent};font-size:12px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;">New enquiry from the website</p>
    <h2 style="margin:0 0 16px;font-size:26px;line-height:1.1;letter-spacing:-0.035em;color:${C.text};font-weight:500;">${business || name}</h2>
    <p style="margin:0;color:${C.muted};font-size:15px;line-height:1.7;"><span style="color:${C.text};font-weight:600;">${name}</span> wants a call back${summary ? ` about the <span style="color:${C.text};">${summary}</span>` : ''}.</p>
    <div style="margin:28px 0 0;">${buttons}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;background:${C.card};border:1px solid ${C.line};border-radius:20px;">
      <tr><td class="card-pad" style="padding:6px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
      </td></tr>
    </table>
    <div style="border-top:1px solid ${C.line};margin-top:36px;padding-top:20px;">
      <p style="color:${C.faint};font-size:13px;line-height:1.55;margin:0;">Hit reply to answer ${first} by email. It goes straight to them.</p>
    </div>
  </td></tr>
  <tr><td class="gutter" style="padding:28px 40px 0;color:${C.foot};font-size:12px;">
    &copy; ${new Date().getFullYear()} Tui Media &middot; <a href="https://tuimedia.nz" style="color:${C.faint};text-decoration:none;">www.tuimedia.nz</a>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Needs CRM_ENQUIRY_URL (https://<crm>/api/enquiry) and CRM_ENQUIRY_SECRET set
// in the Vercel project. With either missing this is a no-op, which is the
// right behaviour for a preview deployment that has no business writing to the
// live CRM.
async function postToCrm(data) {
  const url = process.env.CRM_ENQUIRY_URL;
  const secret = process.env.CRM_ENQUIRY_SECRET;
  if (!url || !secret) {
    console.warn('CRM_ENQUIRY_URL/CRM_ENQUIRY_SECRET not set — enquiry emailed but not filed in the CRM');
    return;
  }

  // A slow CRM must not hold up the visitor's form submission. The email has
  // already gone by this point, so abandoning the write costs a record, not
  // the lead.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 5000);
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-enquiry-secret': secret },
      body: JSON.stringify(data),
      signal: abort.signal
    });
    if (!resp.ok) {
      console.error('CRM enquiry write failed', resp.status, await resp.text());
    }
  } catch (err) {
    console.error('CRM enquiry write failed', err);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  if (!originOk(req)) {
    return res.status(403).json({ ok: false, error: 'Forbidden' });
  }

  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: 'Invalid request' });
  }

  if (looksLikeSpam(body)) {
    console.warn('Enquiry dropped as spam');
    return res.status(200).json({ ok: true });
  }

  const cleaned = cleanInput(body);
  if (cleaned.error) {
    return res.status(400).json({ ok: false, error: cleaned.error });
  }
  const data = cleaned.data;

  for (const field of REQUIRED) {
    if (!String(data[field] || '').trim()) {
      return res.status(400).json({ ok: false, error: `Missing field: ${field}` });
    }
  }
  if (!emailOk(data.email)) {
    return res.status(400).json({ ok: false, error: 'Invalid email' });
  }
  if (String(data.phone || '').trim() && !phoneOk(data.phone)) {
    return res.status(400).json({ ok: false, error: 'Invalid phone' });
  }

  if (rateLimited(req)) {
    console.warn('Enquiry rate limited');
    return res.status(429).json({ ok: false, error: 'Too many requests' });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Email is not configured' });
  }

  const html = enquiryEmail(data);

  const textBody = FIELD_ORDER
    .filter((f) => String(data[f] || '').trim())
    .map((f) => `${FIELD_LABELS[f]}: ${data[f]}`)
    .join('\n');

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: data.email,
        subject: `Call back now: ${data.business}`
          + (data.interest ? ` (${data.interest})` : ''),
        html,
        text: textBody
      })
    });

    if (!resp.ok) {
      const body = await resp.text();
      console.error('Resend error', resp.status, body);
      return res.status(502).json({ ok: false, error: 'Failed to send email' });
    }

    // Also file it in the CRM, so the answers land against a client record
    // instead of only in an inbox.
    //
    // Deliberately after the email and deliberately non-fatal. The email is
    // what guarantees a human sees the enquiry; the CRM write is what makes it
    // workable. If the CRM is down, mid-deploy, or the secret is wrong, the
    // visitor must still get a success — they did their part, and the enquiry
    // is not lost. The failure is logged for whoever reads the function logs.
    await postToCrm(forCrm(data));

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Enquiry send failed', err);
    return res.status(500).json({ ok: false, error: 'Failed to send email' });
  }
}
