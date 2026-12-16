import extras from '@/data/extras.json';

/** Per-pack extras for packs that don't follow the usual brand-first shape (our own packs). */
export type Extras = {
  tools?: string; skillsNote?: string; firstAsk?: string; extraFiles?: string[];
  references?: { title: string; intro: string; items: { label: string; by: string; url: string }[]; beats?: string[][] };
};
export const extrasOf = (id: string): Extras => (extras as Record<string, Extras>)[id] ?? {};
