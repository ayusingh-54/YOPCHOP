import extras from '@/data/extras.json';

/** Per-pack extras for packs that don't follow the usual brand-first shape (our own packs). */
type Clip = { src: string; poster: string; label: string; note: string };
export type Extras = {
  tools?: string; skillsNote?: string; firstAsk?: string; extraFiles?: string[];
  storyboard?: { title: string; beats: { time: string; name: string; shot: string; line: string; label?: string }[] };
  compare?: { before: Clip; after: Clip };
};
export const extrasOf = (id: string): Extras => (extras as Record<string, Extras>)[id] ?? {};
