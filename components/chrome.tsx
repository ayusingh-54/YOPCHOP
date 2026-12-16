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
          <p className="foot-credit">Most of these packs come from the open-source <a href="https://github.com/social-media-skills/skills" rel="noopener">Social Media Skills</a> project by Frank Heijdenrijk, released under the MIT licence. Every ZIP includes that licence. We sort them into packs, explain them, show what they make, and deliver them to your inbox. The 3D Explainer Shorts pack is our own, under its own licence. Pack photos and videos come from <a href="https://mixkit.co" rel="noopener">Mixkit</a>.</p>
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
