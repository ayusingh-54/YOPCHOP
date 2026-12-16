import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';

export default function NotFound() {
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow status">
        <div className="status-card">
          <h1 className="h2">This page isn’t here</h1>
          <p className="lede">If you followed a link from one of our emails, use the newest email, or track your order with its number.</p>
          <div className="cta-row"><Link className="btn" href="/#packs">See the packs</Link><Link className="btn btn-ghost" href="/order">Track an order</Link></div>
        </div>
      </main>
      <Foot />
    </>
  );
}
