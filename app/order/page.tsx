import type { Metadata } from 'next';
import { Foot, Head } from '@/components/chrome';
import { FindOrder } from '@/components/find-order';

export const metadata: Metadata = { title: 'Track an order' };

export default function TrackPage() {
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow status">
        <div className="status-card">
          <h1 className="h2">Track an order</h1>
          <p className="lede">Your order number starts with YC- and is in the email we sent when you placed the order.</p>
          <FindOrder />
        </div>
      </main>
      <Foot />
    </>
  );
}
