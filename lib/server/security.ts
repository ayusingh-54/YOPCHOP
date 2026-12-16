import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';

export const sha = (s: string) => createHash('sha256').update(s).digest('base64url');
export const token = (bytes = 24) => randomBytes(bytes).toString('base64url');
/** Order numbers people can read out and type: YC-7K3P9Q. No 0/O or 1/I. */
export function orderId() {
  const abc = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', b = randomBytes(6);
  return `YC-${Array.from(b, (x) => abc[x % abc.length]).join('')}`;
}
const same = (a: string, b: string) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return timingSafeEqual(x, y); };

/** Where a request came from, for rate limits only. */
export async function caller() {
  const h = await headers();
  return (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? 'local').trim().slice(0, 64);
}
/** Refuse form posts from other websites. */
export async function sameOrigin() {
  const h = await headers(), o = h.get('origin'); if (!o) return true;
  try { return new URL(o).host === h.get('host'); } catch { return false; }
}

const g = globalThis as unknown as { shopHits?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.shopHits ??= new Map());
/** True when `key` did this more than `n` times in the last `minutes`. Kept in memory: fine for one server. */
export function tooMany(key: string, n: number, minutes: number) {
  const now = Date.now(), list = (hits.get(key) ?? []).filter((t) => t > now - minutes * 60e3); list.push(now); hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => t < now - 3600e3)) hits.delete(k);
  return list.length > n;
}

/* Admin sign-in: one password from .env.local, a signed cookie that lasts 12 hours. */
const COOKIE = 'ycs_admin', HOURS = 12;
const secret = () => process.env.SESSION_SECRET || '';
export const adminReady = () => Boolean(process.env.ADMIN_PASSWORD && secret().length >= 16);
export const passwordOk = (p: string) => adminReady() && same(p, process.env.ADMIN_PASSWORD!);
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('base64url');
export async function startAdmin() {
  const until = Date.now() + HOURS * 3600e3, v = `${until}.${sign(String(until))}`;
  (await cookies()).set(COOKIE, v, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: HOURS * 3600 });
}
export async function endAdmin() { (await cookies()).delete(COOKIE); }
export async function isAdmin() {
  if (!adminReady()) return false;
  const v = (await cookies()).get(COOKIE)?.value ?? '', [until, sig] = v.split('.');
  return Boolean(until && sig && Number(until) > Date.now() && same(sig, sign(until)));
}
