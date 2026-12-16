import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { AdminLogin, OrderActions, SignOut, TestMail } from '@/components/admin';
import { Mark } from '@/components/chrome';
import { CHECK_MINUTES, LINK_USES, upi } from '@/lib/config';
import { packById } from '@/lib/packs';
import { orders, type State } from '@/lib/server/db';
import { mailReady } from '@/lib/server/mail';
import { adminReady, isAdmin } from '@/lib/server/security';

export const metadata: Metadata = { title: 'Orders', robots: { index: false, follow: false } };
const when = (t: number) => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(t);
const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60e3); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ${m % 60} min ago` : `${Math.floor(m / 1440)} days ago`; };
const TABS: { id: State | 'all'; label: string }[] = [{ id: 'waiting', label: 'To check' }, { id: 'sent', label: 'Sent' }, { id: 'rejected', label: 'Problems' }, { id: 'all', label: 'All' }];

export default async function Admin({ searchParams }: PageProps<'/admin'>) {
  await connection();
  if (!adminReady()) return <main className="wrap login"><div className="panel"><h1 className="h3">Admin is switched off</h1><p>Set <code>ADMIN_PASSWORD</code> and a long <code>SESSION_SECRET</code> in <code>.env.local</code>, then restart the server.</p></div></main>;
  if (!(await isAdmin())) return <main className="wrap login"><AdminLogin /></main>;
  const q = await searchParams, tab = TABS.find((t) => t.id === q.show)?.id ?? 'waiting', [list, counts] = await Promise.all([orders.list(tab), orders.counts()]);
  return (
    <main className="wrap admin">
      <div className="admin-bar">
        <Link href="/" className="brand"><Mark /></Link>
        <div className="counts">{TABS.map((t) => <Link key={t.id} href={`/admin?show=${t.id}`} className="pill" style={t.id === tab ? { background: 'var(--ink)', color: '#fff' } : undefined}>{t.label}{t.id !== 'all' ? ` · ${counts[t.id] ?? 0}` : ''}</Link>)}</div>
        {mailReady() && process.env.ADMIN_EMAIL && <TestMail />}
        <SignOut />
      </div>
      {!mailReady() && <p className="note">Email isn’t set up, so emails are saved in <code>private/outbox</code> instead of being sent. After you press Send, copy the link shown and send it yourself, or add the SMTP settings (on the live site: in the Vercel project’s settings, then redeploy).</p>}
      {!upi().id && <p className="note">No UPI ID is set, so the checkout shows no QR code. Add <code>UPI_ID</code> and <code>UPI_NAME</code> to <code>.env.local</code>.</p>}
      {list.length === 0 ? <div className="panel"><p className="lede">{tab === 'waiting' ? 'Nothing to check. New orders appear here, oldest first.' : 'No orders here yet.'}</p></div> : (
        <div className="orders">
          {list.map((o) => {
            const late = o.state === 'waiting' && Date.now() - o.created > CHECK_MINUTES * 60e3;
            return (
              <article key={o.id} className="order" data-late={late}>
                <a className="thumb" href={`/api/admin/shot/${o.id}`} target="_blank" rel="noopener" aria-label={`Open the screenshot for ${o.id}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- private image behind the admin cookie */}
                  <img src={`/api/admin/shot/${o.id}`} alt="" loading="lazy" />
                </a>
                <div className="order-main">
                  <div className="order-head"><h3>{packById(o.pack)?.title ?? o.pack}</h3><span className="pill mono">{o.id}</span><span className={o.state === 'sent' ? 'badge badge-sent' : o.state === 'rejected' ? 'badge badge-rejected' : 'badge'}>{o.state === 'waiting' ? (late ? `Waiting ${ago(o.created).replace(' ago', '')}` : 'To check') : o.state === 'sent' ? 'Sent' : 'Problem'}</span></div>
                  <dl className="kv">
                    <dt>Buyer</dt><dd>{o.name} · <a href={`mailto:${o.email}`}>{o.email}</a></dd>
                    <dt>UPI ref</dt><dd className="mono">{o.utr || '—'}</dd>
                    <dt>Placed</dt><dd>{when(o.created)} <span className="muted">({ago(o.created)})</span></dd>
                    {o.state === 'sent' && <><dt>Downloads</dt><dd>{o.downloads} of {LINK_USES}{o.linkExpires && o.linkExpires < Date.now() ? ' · link expired' : ''}</dd></>}
                    {o.state === 'rejected' && <><dt>Told them</dt><dd style={{ fontWeight: 400 }}>{o.note}</dd></>}
                  </dl>
                  <OrderActions id={o.id} state={o.state} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
