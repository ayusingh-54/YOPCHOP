import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Foot, Head } from '@/components/chrome';
import { Refresh } from '@/components/refresh';
import { CHECK_MINUTES, LINK_DAYS, LINK_USES, PRICE_TEXT } from '@/lib/config';
import { packById } from '@/lib/packs';
import { orders } from '@/lib/server/db';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };
const when = (t: number) => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(t);
const hide = (e: string) => e.replace(/^(.{2})[^@]*(@.*)$/, (_, a, b) => `${a}•••${b}`);

/** The order page the buyer lands on, and the one linked from every email. The `k` key keeps strangers out. */
export default async function OrderPage({ params, searchParams }: PageProps<'/order/[id]'>) {
  const { id } = await params, q = await searchParams, o = await orders.get(id);
  if (!o || q.k !== o.key) notFound();
  const pack = packById(o.pack), late = o.state === 'waiting' && Date.now() - o.created > CHECK_MINUTES * 60e3;
  const badge = o.state === 'sent' ? ['badge badge-sent', 'Sent'] : o.state === 'rejected' ? ['badge badge-rejected', 'Needs your reply'] : ['badge', 'Checking payment'];
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow status">
        {o.state === 'waiting' && <Refresh seconds={30} />}
        <div className="status-card">
          <span className={badge[0]} data-live={o.state === 'waiting'}>{badge[1]}</span>
          <h1 className="h2">
            {o.state === 'sent' ? 'Your pack is in your inbox.' : o.state === 'rejected' ? 'We couldn’t confirm your payment yet.' : q.new ? `Got it, ${o.name.split(' ')[0]}. We’re checking your payment.` : 'We’re checking your payment.'}
          </h1>
          <p className="lede">
            {o.state === 'sent' ? <>We emailed a download link to <b>{hide(o.email)}</b>. It works for {LINK_DAYS} days and {LINK_USES} downloads. Not there? Check Spam and Promotions, then search for “Yapchop”.</>
              : o.state === 'rejected' ? <>{o.note} Reply to the email we sent to <b>{hide(o.email)}</b> with a clearer screenshot or the 12-digit UPI reference, and we’ll send your pack as soon as it matches.</>
              : late ? <>This is taking longer than usual, sorry. It’s still in the queue and you’ll get an email at <b>{hide(o.email)}</b> the moment it’s checked.</>
              : <>We check every payment by hand. Your download link will arrive at <b>{hide(o.email)}</b> within {CHECK_MINUTES} minutes. You can close this page, or leave it open: it updates by itself.</>}
          </p>
          <ol className="timeline" aria-label="Order progress">
            <li data-on="true"><b>Screenshot received</b><small>{when(o.created)}</small></li>
            <li data-on={o.state !== 'waiting'}><b>{o.state === 'rejected' ? 'Payment not matched' : 'Payment checked'}</b>{o.decided && <small>{when(o.decided)}</small>}</li>
            <li data-on={o.state === 'sent'}><b>ZIP emailed</b>{o.state === 'sent' && o.decided && <small>{when(o.decided)}</small>}</li>
          </ol>
          <dl className="kv">
            <dt>Order</dt><dd className="mono">{o.id}</dd>
            <dt>Pack</dt><dd>{pack ? <Link href={`/packs/${pack.id}`}>{pack.title}</Link> : o.pack}</dd>
            <dt>Amount</dt><dd>{PRICE_TEXT} by UPI</dd>
          </dl>
        </div>
        <p className="muted" style={{ fontSize: 14 }}>Bookmark this page or keep the email: your order number is <span className="mono">{o.id}</span>. While you wait, read the <Link href="/install">install guide</Link>.</p>
      </main>
      <Foot />
    </>
  );
}
