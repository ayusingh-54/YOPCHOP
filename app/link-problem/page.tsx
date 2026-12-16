import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';
import { LINK_DAYS, LINK_USES } from '@/lib/config';

export const metadata: Metadata = { title: 'Download link', robots: { index: false } };
const WHY: Record<string, [string, string]> = {
  expired: ['This download link has expired', `Links work for ${LINK_DAYS} days. Reply to the email that brought you here and we’ll send a fresh one.`],
  used: ['This link has been used up', `Each link allows ${LINK_USES} downloads. Reply to the email that brought you here and we’ll send a fresh one.`],
  missing: ['The file isn’t available right now', 'This is our fault. Reply to the email that brought you here and we’ll sort it out quickly.'],
  unknown: ['This link doesn’t work', 'It may have been copied only in part, or replaced by a newer link. Use the newest email from us, or track your order.'],
};

export default async function LinkProblem({ searchParams }: PageProps<'/link-problem'>) {
  const q = await searchParams, [title, body] = WHY[String(q.why)] ?? WHY.unknown;
  const order = typeof q.order === 'string' && typeof q.k === 'string' ? `/order/${encodeURIComponent(q.order)}?k=${encodeURIComponent(q.k)}` : '/order';
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow status">
        <div className="status-card">
          <span className="badge badge-rejected">Download</span>
          <h1 className="h2">{title}</h1>
          <p className="lede">{body}</p>
          <Link className="btn" href={order} style={{ justifySelf: 'start' }}>See your order</Link>
        </div>
      </main>
      <Foot />
    </>
  );
}
