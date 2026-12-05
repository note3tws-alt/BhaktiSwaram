/** Shared helpers for BhaktiSwaram's Netlify Functions. */
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...headers },
  });

export const clean = (v: unknown, max: number) =>
  (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Retention periods (also stated in the privacy policy). */
export const FEEDBACK_RETENTION_DAYS = 365;
export const COMPLAINT_RETENTION_DAYS = 3 * 365; // counted from the date the complaint was closed

/** Constant-time comparison of the admin token (set ADMIN_TOKEN in Netlify environment variables). */
export function isAdmin(req: Request): boolean {
  const token = process.env.ADMIN_TOKEN ?? '';
  if (token.length < 24) return false; // admin is off until a long random token is configured
  const got = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (got.length !== token.length) return false;
  let diff = 0;
  for (let i = 0; i < token.length; i++) diff |= token.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}
