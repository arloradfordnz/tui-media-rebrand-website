// Vercel serverless function. Receives the booking form and emails the
// details via Resend instead of the visitor's own mail client.
// Needs RESEND_API_KEY set in the Vercel project's environment variables.

const TO = 'hello@tuimedia.nz';
const FROM = 'Tui Media <noreply@tuimedia.nz>';

const FIELD_LABELS = {
  name: 'Name',
  business: 'Business',
  email: 'Email',
  interest: 'What are you after?',
  sell: 'What do you sell?',
  value: "What's a customer worth to you?",
  spend: 'Monthly ad spend',
  when: 'When do you want to start?',
  decision: 'Who signs this off?',
  capacity: 'Could you handle more work right now?',
  notes: 'Anything else?'
};
const FIELD_ORDER = ['name', 'business', 'email', 'interest', 'sell', 'value', 'spend', 'when', 'decision', 'capacity', 'notes'];
const REQUIRED = ['name', 'business', 'email', 'sell', 'value', 'spend', 'when', 'decision', 'capacity'];
// `interest` is required in the form but not here, so a tab still holding
// the page from before it existed can still send its enquiry.

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ── The CRM's email look, as literals ───────────────────────────────────────
   Copied from tui-media-crm/lib/email.ts so this notification reads like every
   other email the CRM sends you. If one moves, move the other. */
const C = {
  paper: '#060D1A',
  surface: '#0F1930',
  ink: '#EFF2F8',
  muted: '#8996B2',
  faint: '#7A88A6',
  accent: '#6E9BF7',
  accentInk: '#0A1428',
  rule: 'rgba(239, 242, 248, 0.13)',
  radius: '32px',
  pill: '999px'
};
const DASHBOARD = 'https://dashboard.tuimedia.nz';

const LABEL_STYLE = `color:${C.faint};font-size:11px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;margin:0 0 6px;`;

function card(content) {
  return `<div class="card-pad" style="background:${C.surface};border-radius:${C.radius};padding:24px 26px;margin:24px 0 0;">${content}</div>`;
}

function field(label, value, first) {
  return `<div style="${first ? '' : `border-top:1px solid ${C.rule};margin-top:16px;padding-top:16px;`}">
      <p style="${LABEL_STYLE}">${escapeHtml(label)}</p>
      <p style="color:${C.ink};font-size:15px;line-height:1.55;margin:0;">${escapeHtml(value).replace(/\n/g, '<br>')}</p>
    </div>`;
}

function renderEmail(data, clientId) {
  const has = (f) => String(data[f] || '').trim();
  const dashboardUrl = clientId ? `${DASHBOARD}/dashboard/clients/${clientId}` : `${DASHBOARD}/dashboard/clients`;

  // Who it is up top, the answers in a card, the free-text note on its own.
  const contactFields = ['name', 'business', 'email'].filter(has);
  const answerFields = FIELD_ORDER.filter((f) => !contactFields.includes(f) && f !== 'notes' && has(f));

  const contactCard = card(contactFields.map((f, i) => field(FIELD_LABELS[f], data[f], i === 0)).join(''));
  const answersCard = answerFields.length
    ? card(answerFields.map((f, i) => field(FIELD_LABELS[f], data[f], i === 0)).join(''))
    : '';
  const notesCard = has('notes')
    ? card(`<p style="${LABEL_STYLE}margin-bottom:8px;">${escapeHtml(FIELD_LABELS.notes)}</p>
      <p style="color:${C.ink};font-size:15px;line-height:1.65;margin:0;">${escapeHtml(data.notes).replace(/\n/g, '<br>')}</p>`)
    : '';

  const interest = has('interest') ? ` about <span style="color:${C.ink};">${escapeHtml(data.interest)}</span>` : '';
  const preheader = `${data.name} from ${data.business} filled out the enquiry form.`;

  return `<!DOCTYPE html>
<html lang="en" style="background:${C.paper};margin:0;padding:0;">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="dark only" />
    <meta name="supported-color-schemes" content="dark only" />
    <style>
      @font-face {
        font-family: 'Bricolage Grotesque';
        font-style: normal;
        font-weight: 200 800;
        font-display: swap;
        src: url(${DASHBOARD}/fonts/bricolage-grotesque-latin.woff2) format('woff2');
      }
      :root { color-scheme: dark only; supported-color-schemes: dark only; }
      html, body { background:${C.paper} !important; margin:0 !important; padding:0 !important; }
      @media (prefers-color-scheme: light) {
        html, body, .email-bg { background:${C.paper} !important; }
      }
      @media (max-width: 600px) {
        .gutter { padding-left:22px !important; padding-right:22px !important; }
        .card-pad { padding:20px !important; }
      }
    </style>
  </head>
  <body bgcolor="${C.paper}" style="background:${C.paper};margin:0;padding:0;font-family:'Bricolage Grotesque','Helvetica Neue',Helvetica,Arial,sans-serif;color:${C.ink};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.paper};font-size:1px;line-height:1px;">${escapeHtml(preheader)}${'&#847;&zwnj;&nbsp;'.repeat(30)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" class="email-bg" style="background:${C.paper};width:100%;margin:0;padding:0;">
      <tr>
        <td align="center" bgcolor="${C.paper}" style="background:${C.paper};padding:48px 0;">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="background:${C.paper};width:100%;max-width:560px;margin:0 auto;">
            <tr>
              <td align="left" class="gutter" style="padding:0 40px 36px;">
                <img src="${DASHBOARD}/Primary_White.png" alt="Tui Media" width="140" height="29" style="display:block;border:0;outline:none;text-decoration:none;" />
              </td>
            </tr>
            <tr>
              <td class="gutter" style="padding:0 40px;">
                <h2 style="margin:0 0 20px;font-size:26px;line-height:1.1;letter-spacing:-0.035em;color:${C.ink};font-weight:500;">Kia ora Arlo,</h2>
                <p style="color:${C.muted};font-size:15px;line-height:1.7;margin:0;"><span style="color:${C.ink};font-weight:600;">${escapeHtml(data.name)}</span> from <span style="color:${C.ink};">${escapeHtml(data.business)}</span> just filled out the enquiry form on tuimedia.nz${interest}.</p>
                ${contactCard}
                ${answersCard}
                ${notesCard}
                <div style="margin:28px 0 0;">
                  <a href="${dashboardUrl}" style="display:inline-block;background:${C.accent};color:${C.accentInk};padding:13px 28px;border-radius:${C.pill};text-decoration:none;font-weight:600;font-size:14px;letter-spacing:-0.01em;">Open in the dashboard</a>
                </div>
                <p style="color:${C.ink};font-size:15px;font-weight:600;margin:36px 0 0;">Tui Media</p>
                <div style="border-top:1px solid ${C.rule};margin-top:36px;padding-top:20px;">
                  <p style="color:${C.faint};font-size:13px;line-height:1.55;margin:0;">Reply to this email and it goes straight to ${escapeHtml(data.name)} at <a href="mailto:${escapeHtml(data.email)}" style="color:${C.ink};text-decoration:underline;">${escapeHtml(data.email)}</a></p>
                </div>
              </td>
            </tr>
            <tr>
              <td align="left" class="gutter" style="padding:28px 40px 0;color:#5F6E8C;font-size:12px;">
                &copy; ${new Date().getFullYear()} Tui Media &middot; <a href="https://tuimedia.nz" style="color:${C.faint};text-decoration:none;">www.tuimedia.nz</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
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
    return null;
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
      return null;
    }
    const json = await resp.json().catch(() => ({}));
    return json.clientId || null;
  } catch (err) {
    console.error('CRM enquiry write failed', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const data = req.body || {};

  for (const field of REQUIRED) {
    if (!String(data[field] || '').trim()) {
      return res.status(400).json({ ok: false, error: `Missing field: ${field}` });
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ ok: false, error: 'Invalid email' });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Email is not configured' });
  }

  const textBody = FIELD_ORDER
    .filter((f) => String(data[f] || '').trim())
    .map((f) => `${FIELD_LABELS[f]}: ${data[f]}`)
    .join('\n');

  // Filed in the CRM first so the email can link straight to the new client.
  // Still non-fatal: postToCrm gives up after 5s and returns null, and the
  // email then goes out with a link to the clients list instead. The email is
  // what guarantees a human sees the enquiry, so it always sends.
  const clientId = await postToCrm(data);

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
        subject: data.interest
          ? `New enquiry (${data.interest}): ${data.business}`
          : `New enquiry: ${data.business}`,
        html: renderEmail(data, clientId),
        text: textBody
      })
    });

    if (!resp.ok) {
      const body = await resp.text();
      console.error('Resend error', resp.status, body);
      return res.status(502).json({ ok: false, error: 'Failed to send email' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Enquiry send failed', err);
    return res.status(500).json({ ok: false, error: 'Failed to send email' });
  }
}
