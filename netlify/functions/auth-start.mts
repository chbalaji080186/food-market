// POST /api/auth/start  { email }  emails a 6-digit sign-in code and returns the challenge it belongs to.
// Needs RESEND_API_KEY in Netlify; without it no code is sent and nobody can sign in.
import type { Context } from '@netlify/functions';
import { SITE } from '../../lib/site.ts';
import { CODE_MINUTES, allow, cleanEmail, createCode, dropCode } from '../lib/auth.mts';
import { catalogStore, json } from '../lib/shared.mts';

const GUEST_HINT = 'You can still order without signing in.';

export default async (req: Request, context: Context) => {
  if (req.method !== 'POST' || !(req.headers.get('content-type') ?? '').includes('application/json')) return json({ error: 'Not found' }, 404);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const email = cleanEmail(body?.email);
  if (!email) return json({ error: 'Enter a valid email address.' }, 400);

  const key = Netlify.env.get('RESEND_API_KEY');
  if (!key) return json({ error: `Email sign-in is not ready yet. ${GUEST_HINT}` }, 503);

  const store = catalogStore(context);
  // Many phones share one connection on mobile networks, so that limit is looser than the one per address.
  if (!(await allow(store, 'ip', context.ip, 30, 60))) return json({ error: `Too many codes requested. Try again in an hour. ${GUEST_HINT}` }, 429);
  if (!(await allow(store, 'wait', email, 1, 0.5))) return json({ error: 'We just sent a code. Wait 30 seconds before asking for another.' }, 429);
  if (!(await allow(store, 'email', email, 5, 60))) return json({ error: `Too many codes requested for this email. Try again in an hour. ${GUEST_HINT}` }, 429);

  const { challenge, code } = await createCode(store, email);
  let status = 0;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', 'idempotency-key': challenge },
      body: JSON.stringify({ from: SITE.signInFrom, to: [email], reply_to: SITE.email, subject: `${code} is your ${SITE.name} sign-in code`, text: text(code), html: html(code) }),
      signal: AbortSignal.timeout(8000),
    });
    status = res.status;
    if (res.ok) return json({ ok: true, challenge });
    console.error('Resend refused the sign-in email:', status, (await res.text()).slice(0, 300).replaceAll(email, '[email]'));
  } catch (e) {
    console.error('Could not reach Resend:', (e as Error).name);
  }
  await dropCode(store, challenge);
  return json({ error: status === 429 ? `We can't send more codes right now. Please try later. ${GUEST_HINT}` : `We could not send the code. Please try again. ${GUEST_HINT}` }, 502);
};

const note = `It works once, for ${CODE_MINUTES} minutes. ${SITE.name} will never call or message you to ask for it. If you did not try to sign in, ignore this email.`;
const text = (code: string) => `Your ${SITE.name} sign-in code is ${code}\n\n${note}\n\n${SITE.name}, ${SITE.phone}\n`;
const html = (code: string) => `<!doctype html><html lang="en"><body style="margin:0;background:#f4f6f8;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1b2430">
<table role="presentation" align="center" width="100%" style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px"><tr><td style="padding:28px">
<p style="margin:0 0 20px;font-size:20px;font-weight:bold;color:#14284b">${SITE.name}</p>
<p style="margin:0 0 12px;font-size:16px">Your sign-in code is</p>
<p style="margin:0 0 20px;font-size:34px;font-weight:bold;letter-spacing:8px">${code}</p>
<p style="margin:0;font-size:14px;line-height:1.5;color:#4a5563">${note}</p>
</td></tr></table></body></html>`;

// Netlify also blocks rapid repeats from one connection before this code runs.
export const config = { path: '/api/auth/start', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
