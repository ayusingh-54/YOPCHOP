'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Media } from '@/lib/media';
import { LiveMedia } from './live-media';

export type CardData = { id: string; title: string; tagline: string; group: string; count: number; media: Media | null };

/** The catalogue with a filter. Each card's profile video plays while you point at it. */
export function PacksGrid({ cards, groups, price }: { cards: CardData[]; groups: { id: string; label: string }[]; price: string }) {
  const [on, setOn] = useState('all'), shown = on === 'all' ? cards : cards.filter((c) => c.group === on);
  return (
    <>
      <div className="filters" role="group" aria-label="Show packs for">
        {[{ id: 'all', label: `All ${cards.length}` }, ...groups].map((g) => (
          <button key={g.id} type="button" aria-pressed={on === g.id} onClick={() => setOn(g.id)}>{g.label}</button>
        ))}
      </div>
      <ul className="grid" aria-live="polite">
        {shown.map((c) => (
          <li key={c.id}>
            <Link href={`/packs/${c.id}`} className="card">
              {c.media && <LiveMedia m={c.media} mode="hover" className="card-media" />}
              <span className="card-body">
                <span className="card-title">{c.title}</span>
                <span className="card-line">{c.tagline}</span>
                <span className="card-foot"><span>{c.count} skills</span><b>{price}</b></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
