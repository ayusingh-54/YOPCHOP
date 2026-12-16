import { LINK_DAYS, siteUrl } from '@/lib/config';
import { orders } from '@/lib/server/db';
import { mail, mailReady } from '@/lib/server/mail';
import { isAdmin, sameOrigin, sha, token } from '@/lib/server/security';

/**
 * approve: makes a fresh download link and emails it (also used to resend: the old link stops working).
 * reject: tells the buyer what is missing. The order can still be approved later.
 */
export async function POST(req: Request, { params }: RouteContext<'/api/admin/orders/[id]'>) {
  if (!(await sameOrigin())) return Response.json({ error: 'Use the admin page on this website.' }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: 'Sign in to the admin page first. Sign-ins last 12 hours.' }, { status: 401 });
  const o = await orders.get((await params).id); if (!o) return Response.json({ error: 'No such order.' }, { status: 404 });
  const b = await req.json().catch(() => null);

  if (b?.action === 'approve') {
    const t = token(24), link = `${siteUrl()}/d/${t}`;
    await orders.approve(o.id, sha(t), Date.now() + LINK_DAYS * 86400e3);
    try { await mail.ready({ ...o, state: 'sent' }, link); }
    catch (e) { console.error('[mail]', o.id, e); return Response.json({ ok: true, link, emailed: false, warning: 'The link is ready but the email failed. Copy the link and send it yourself, or check the SMTP settings.' }); }
    return Response.json({ ok: true, link, emailed: mailReady() });
  }
  if (b?.action === 'reject') {
    const note = String(b.note ?? '').trim().slice(0, 400) || 'We could not find a ₹150 payment matching your screenshot.';
    if (!(await orders.reject(o.id, note))) return Response.json({ error: 'This order was already sent. It can’t be marked as a problem now.' }, { status: 409 });
    try { await mail.problem({ ...o, note }); } catch (e) { console.error('[mail]', o.id, e); return Response.json({ ok: true, emailed: false, warning: 'Saved, but the email to the buyer failed.' }); }
    return Response.json({ ok: true, emailed: mailReady() });
  }
  return Response.json({ error: 'Choose send or problem.' }, { status: 400 });
}
