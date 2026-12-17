import Link from 'next/link';

export function Mark() {
  return <span className="mark" aria-hidden="true"><span>yapchop</span><span className="mark-sk">skills</span></span>;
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
        <Link href="/#packs" className="btn btn-sm top-cta">Browse packs</Link>
        <details className="menu">
          <summary aria-label="Menu"><span /><span /></summary>
          <nav aria-label="Menu">
            <Link href="/#packs">Packs</Link>
            <Link href="/#how">How buying works</Link>
            <Link href="/install">Install guide</Link>
            <Link href="/order">Track an order</Link>
          </nav>
        </details>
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
          <p className="foot-credit">Skill packs that teach your AI to plan, write and make content. Made in India, paid by UPI, checked by a person.</p>
        </div>
        <nav aria-label="Footer">
          <Link href="/#packs">Packs</Link>
          <Link href="/install">Install guide</Link>
          <Link href="/order">Track an order</Link>
          <Link href="/terms">Terms and refunds</Link>
        </nav>
      </div>
    </footer>
  );
}
