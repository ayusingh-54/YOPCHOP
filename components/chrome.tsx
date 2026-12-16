import Link from 'next/link';
import { PRICE_TEXT } from '@/lib/config';

export function Mark() {
  return <span className="mark" aria-hidden="true"><span className="mark-yap">yap</span><span className="mark-chop">chop</span><span className="mark-sk">skills</span></span>;
}

export function Head() {
  return (
    <header className="top">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap top-in">
        <Link href="/" className="brand" aria-label="Yapchop Skills home"><Mark /></Link>
        <nav aria-label="Main">
          <Link href="/#packs">Packs</Link>
          <Link href="/#how">How buying works</Link>
          <Link href="/install">Install guide</Link>
          <Link href="/order">Track an order</Link>
        </nav>
        <Link href="/#packs" className="btn btn-sm">Every pack {PRICE_TEXT}</Link>
      </div>
    </header>
  );
}

export function Foot() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <Mark />
          <p className="foot-credit">AI skill packs for creators and small brands. Pay by UPI, a person checks it, the pack lands in your inbox.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/install">Install guide</Link>
          <Link href="/order">Track an order</Link>
          <Link href="/terms">Terms and refunds</Link>
        </nav>
      </div>
    </footer>
  );
}
