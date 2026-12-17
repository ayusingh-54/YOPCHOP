'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Media } from '@/lib/media';

export type CardData = { id: string; title: string; tagline: string; group: string; count: number; media: Media | null; isNew?: boolean };

/**
 * The catalogue as a price list, with a filter. On a desktop with a mouse, a larger preview of the pack's video
 * follows the pointer along the list. Touch screens and reduced-motion visitors get the plain list.
 */
export function PacksGrid({ cards, groups, price }: { cards: CardData[]; groups: { id: string; label: string }[]; price: string }) {
  const [on, setOn] = useState('all'), shown = on === 'all' ? cards : cards.filter((c) => c.group === on);
  const label = (id: string) => groups.find((g) => g.id === id)?.label ?? '';
  const peek = useRef<HTMLDivElement>(null), vid = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState<CardData | null>(null), [fine, setFine] = useState(false);
  const [last, setLast] = useState<CardData | null>(null); // stays shown while the preview fades out
  useEffect(() => { if (hover) setLast(hover); }, [hover]);

  useEffect(() => {
    const ok = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 900px)');
    const set = () => setFine(ok.matches); set(); ok.addEventListener('change', set);
    return () => ok.removeEventListener('change', set);
  }, []);

  // Follow the pointer without re-rendering: write the position straight to the element, once per frame.
  useEffect(() => {
    if (!fine) return;
    let x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!(e.target instanceof Element && e.target.closest('.row'))) setHover(null);
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0; const el = peek.current; if (!el) return;
        const w = el.offsetWidth, h = el.offsetHeight, left = Math.min(x + 28, innerWidth - w - 16), top = Math.max(16, Math.min(y - h / 2, innerHeight - h - 16));
        el.style.transform = `translate(${left}px, ${top}px)`;
      });
    };
    // Scrolling moves the rows from under a still pointer without any pointer event: hide the preview then.
    const hide = () => setHover(null);
    addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', hide, { passive: true });
    return () => { removeEventListener('pointermove', move); removeEventListener('scroll', hide); cancelAnimationFrame(raf); };
  }, [fine]);

  useEffect(() => { const v = vid.current; if (!v) return; if (hover) v.play().catch(() => {}); else v.pause(); }, [hover]);

  return (
    <>
      <div className="filters" role="group" aria-label="Show packs for">
        {[{ id: 'all', label: `All ${cards.length}` }, ...groups].map((g) => (
          <button key={g.id} type="button" aria-pressed={on === g.id} onClick={() => setOn(g.id)}>{g.label}</button>
        ))}
      </div>
      <ul className="shelf" aria-live="polite" onPointerLeave={() => setHover(null)}>
        {shown.map((c) => (
          <li key={c.id}>
            <Link href={`/packs/${c.id}`} className="row" onPointerEnter={() => fine && setHover(c)}>
              <span className="row-pic">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local photos, already sized */}
                {c.media && <img src={c.media.photo} alt="" loading="lazy" decoding="async" style={{ objectPosition: c.media.pos }} />}
              </span>
              <span className="row-name"><b>{c.title}{c.isNew && <span className="new">New</span>}</b><span>{c.tagline}</span></span>
              <span className="row-tag">{label(c.group)}</span>
              <span className="row-n">{c.count} skills</span>
              <span className="row-go">{price}</span>
            </Link>
          </li>
        ))}
      </ul>
      {fine && (
        <div className="peek" ref={peek} data-on={Boolean(hover?.media)} aria-hidden="true">
          {last?.media && <video key={last.id} ref={vid} src={last.media.video} poster={last.media.photo} muted loop playsInline autoPlay preload="auto" style={{ objectPosition: last.media.pos }} />}
          {last && <p>{last.tagline}</p>}
        </div>
      )}
    </>
  );
}
