import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import QRCode from 'qrcode';
import { Checkout } from '@/components/checkout';
import { Foot, Head } from '@/components/chrome';
import { mediaOf } from '@/lib/media';
import { CHECK_MINUTES, PRICE, PRICE_TEXT, upi } from '@/lib/config';
import { packById } from '@/lib/packs';

export async function generateMetadata({ params }: PageProps<'/buy/[id]'>): Promise<Metadata> {
  const p = packById((await params).id); return { title: p ? `Buy ${p.title}` : 'Buy', robots: { index: false } };
}

export default async function BuyPage({ params }: PageProps<'/buy/[id]'>) {
  await connection(); // reads the UPI settings on every visit, so changing them needs no rebuild
  const p = packById((await params).id); if (!p) notFound();
  const u = upi(), m = mediaOf(p.id);
  // Spaces as %20, not +: some UPI apps show a + literally.
  const q = { pa: u.id, pn: u.name, am: PRICE.toFixed(2), cu: 'INR', tn: `Yapchop ${p.title}`.slice(0, 50) };
  const link = u.id ? `upi://pay?${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}` : '';
  const qr = link ? await QRCode.toDataURL(link, { margin: 1, width: 360, errorCorrectionLevel: 'M', color: { dark: '#17161a', light: '#ffffff' } }) : '';
  return (
    <>
      <Head />
      <main id="main" className="wrap">
        <p className="crumbs"><Link href={`/packs/${p.id}`}>{p.title}</Link> / Checkout</p>
        <div className="buy">
          <Checkout pack={{ id: p.id, title: p.title }} upi={{ id: u.id, name: u.name, link, qr }} price={PRICE_TEXT} minutes={CHECK_MINUTES} testMode={!u.id && process.env.NODE_ENV !== 'production'} />
          <aside className="buy-side" aria-label="Your order">
            {m && (
              <div className="buy-pack">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local photo */}
                <img src={m.photo} alt="" style={{ objectPosition: m.pos }} />
                <div><b>{p.title}</b><span>{p.tagline}</span></div>
              </div>
            )}
            <div className="summary">
              <div className="summary-row"><span>{p.title} pack</span><b>{PRICE_TEXT}</b></div>
              <div className="summary-row muted"><span>{p.skills.length} skills, install guide, licence</span></div>
              <div className="summary-row summary-total"><span>Total</span><b>{PRICE_TEXT}</b></div>
              <p className="muted" style={{ fontSize: 14 }}>Delivered to your email as a download link within {CHECK_MINUTES} minutes of checking the payment.</p>
            </div>
          </aside>
        </div>
      </main>
      <Foot />
    </>
  );
}
