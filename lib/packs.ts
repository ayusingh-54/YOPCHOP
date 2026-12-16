import data from '@/data/packs.json';

export type Skill = { id: string; name: string; line: string; files: number };
export type Group = 'start' | 'make' | 'run' | 'platform';
export type Pack = { id: string; title: string; tagline: string; blurb: string; order: string[]; skills: Skill[]; rank: number; group: Group; own?: boolean; featured?: boolean };

export const PACKS = data as Pack[];
export const packById = (id: string) => PACKS.find((p) => p.id === id) ?? null;
export const GROUPS: { id: Group; label: string; line: string }[] = [
  { id: 'start', label: 'Start here', line: 'Set up your brand and voice first' },
  { id: 'make', label: 'Make things', line: 'Writing, video, design, sound' },
  { id: 'platform', label: 'Grow on a platform', line: 'One pack per app' },
  { id: 'run', label: 'Run it well', line: 'Planning, engagement, numbers, clients' },
];
/** Every skill once, for counting. Several packs share the same core skills. */
export const UNIQUE_SKILLS = new Set(PACKS.flatMap((p) => p.skills.map((s) => s.id))).size;
