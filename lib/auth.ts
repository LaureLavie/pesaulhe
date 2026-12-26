import type { IncomingMessage, ServerResponse } from 'http';
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { serialize, parse } from 'cookie';

const COOKIE_NAME = 'admin_auth';
const DUREE = 60 * 60 * 8; // 8 h

// Sans secret assez long, personne ne peut se connecter
function secret() {
  const s = process.env.SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}
const signer = (data: string, key: string) => createHmac('sha256', key).update(data).digest('hex');
const egal = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export function checkPassword(password: unknown) {
  const attendu = process.env.ADMIN_PASSWORD;
  return !!attendu && !!secret() && typeof password === 'string' && egal(password, attendu);
}

export function isAdminAuthenticated(req: IncomingMessage) {
  const key = secret();
  if (!key) return false;
  const [exp, sig] = (parse(req.headers.cookie ?? '')[COOKIE_NAME] ?? '').split('.');
  return !!sig && Number(exp) > Date.now() && egal(sig, signer(exp, key));
}

function cookie(res: ServerResponse, value: string, maxAge: number) {
  res.setHeader('Set-Cookie', serialize(COOKIE_NAME, value, {
    httpOnly: true, path: '/', maxAge, sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  }));
}

export function setAdminCookie(res: ServerResponse) {
  const exp = String(Date.now() + DUREE * 1000);
  cookie(res, `${exp}.${signer(exp, secret()!)}`, DUREE);
}

export function clearAdminCookie(res: ServerResponse) {
  cookie(res, '', 0);
}
