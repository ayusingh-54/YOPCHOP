import { orders } from '@/lib/server/db';
import { caller, sameOrigin, tooMany } from '@/lib/server/security';

/** Finds an order from its number and the email used. Takes a POST so the email never lands in a URL. */
export async function POST(req: Request) {
  if (!(await sameOrigin())) return Response.json({ error: 'Send the form from this website.' }, { status: 403 });
  if (tooMany(`find:${await caller()}`, 15, 15)) return Response.json({ error: 'Too many tries. Wait fifteen minutes.' }, { status: 429 });
  const b = await req.json().catch(() => null), id = String(b?.id ?? '').trim().toUpperCase().replace(/^YC(?=[^-])/, 'YC-'), email = String(b?.email ?? '').trim().toLowerCase();
  const o = id && email ? await orders.find(id, email) : null;
  return o ? Response.json({ id: o.id, key: o.key }) : Response.json({ error: 'No order matches that number and email. Check both against the email we sent you.' }, { status: 404 });
}
