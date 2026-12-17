import { after } from 'next/server';
import { MAX_SHOT_BYTES, upi } from '@/lib/config';
import { packById } from '@/lib/packs';
import { orders, type Order } from '@/lib/server/db';
import { saveShot } from '@/lib/server/files';
import { mail } from '@/lib/server/mail';
import { caller, orderId, sameOrigin, token, tooMany } from '@/lib/server/security';

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
/** Only real images get saved, judged by their first bytes, not by what the browser claims. */
function imageType(b: Uint8Array) {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  return null;
}
const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!(await sameOrigin())) return bad('Send the form from this website.', 403);
  // A loose limit on attempts (mistakes included), and a strict one on real orders, counted after validation below.
  const ip = await caller(); if (tooMany(`try:${ip}`, 40, 60)) return bad('Too many tries from this connection. Wait an hour, or write to us.', 429);
  if (!upi().id && process.env.NODE_ENV === 'production') return bad('Payments are not open yet. Please try again later.', 503);
  const f = await req.formData().catch(() => null); if (!f) return bad('The form did not arrive. Try again.');
  if (String(f.get('website') ?? '')) return bad('The form did not arrive. Try again.');

  const pack = packById(String(f.get('pack') ?? '')), name = String(f.get('name') ?? '').replace(/\s+/g, ' ').trim(), email = String(f.get('email') ?? '').trim().toLowerCase();
  const utr = String(f.get('utr') ?? '').replace(/\s/g, ''), shot = f.get('shot');
  if (!pack) return bad('Pick a pack first.');
  if (name.length < 2 || name.length > 80) return bad('Enter your name (2 to 80 letters).');
  if (email.length > 120 || !EMAIL.test(email)) return bad('Enter an email address like name@gmail.com.');
  if (utr && !/^[A-Za-z0-9]{6,30}$/.test(utr)) return bad('The UPI reference is the 12-digit number in your payment details. Leave it empty if you can’t find it.');
  if (!(shot instanceof File) || shot.size === 0) return bad('Add the screenshot of your payment.');
  if (shot.size > MAX_SHOT_BYTES) return bad('That image is over 5 MB. Crop it or send a smaller screenshot.');
  const bytes = new Uint8Array(await shot.arrayBuffer()), ext = imageType(bytes);
  if (!ext) return bad('The screenshot must be a PNG, JPG or WebP image.');
  if (tooMany(`order:${ip}`, 8, 60)) return bad('Too many orders from this connection. Try again in an hour, or write to us.', 429);
  if ((await orders.recentFrom(email, ip, Date.now() - 3600e3)) >= 5) return bad('You’ve sent several orders in the last hour. We’ll check those first.', 429);

  const id = orderId();
  const o: Order = { id, key: token(12), pack: pack.id, name, email, utr, shot: `${id}.${ext}`, state: 'waiting', note: '', created: Date.now(), decided: null, linkHash: null, linkExpires: null, downloads: 0, ip };
  try { await saveShot(o.shot, bytes); await orders.add(o); }
  catch (e) { console.error('[order] could not save', id, e); return bad('We couldn’t save your order just now. Try again in a minute.', 503); }
  // The order is saved either way, so the emails go out after the buyer gets their answer (faster checkout).
  // An email that fails is logged, not shown to the buyer as a failed order; the order is on the admin page regardless.
  after(() => Promise.allSettled([mail.received(o), mail.newOrder(o)]).then((r) => r.forEach((x) => x.status === 'rejected' && console.error('[mail]', id, x.reason))));
  return Response.json({ id, key: o.key });
}
