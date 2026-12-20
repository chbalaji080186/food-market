// Protects /admin with a username + password (HTTP Basic Auth), checked on Netlify's servers.
// Set ADMIN_USER and ADMIN_PASSWORD in Netlify → Project configuration → Environment variables.
// If either is missing, the admin page stays locked (fails closed).

declare const Netlify: { env: { get(key: string): string | undefined } };

function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export default async (req: Request, context: { next: () => Promise<Response> }) => {
  const user = Netlify.env.get('ADMIN_USER');
  const pass = Netlify.env.get('ADMIN_PASSWORD');
  if (!user || !pass) {
    return new Response('Admin login is not configured yet. Set ADMIN_USER and ADMIN_PASSWORD in Netlify.', { status: 503 });
  }

  const header = req.headers.get('authorization') ?? '';
  if (header.startsWith('Basic ')) {
    try {
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)));
      const i = decoded.indexOf(':');
      if (i > -1 && safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass)) {
        const res = await context.next();
        res.headers.set('Cache-Control', 'private, no-store');
        return res;
      }
    } catch {}
  }

  return new Response('Login required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Food Market Admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
};

export const config = { path: ['/admin', '/admin/*'] };
