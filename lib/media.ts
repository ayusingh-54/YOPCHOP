import media from '@/data/media.json';

/**
 * Each pack's profile photo and video: public/media/<pack>.jpg and .mp4.
 * Clips come from Mixkit under the Mixkit Stock Video Free License (commercial use allowed, credit appreciated);
 * data/media.json keeps the source page of each one.
 */
type Entry = { title: string; source: string; licence: string; w: number; h: number; pos?: string };
const list = media as Record<string, Entry>;
export function mediaOf(id: string) {
  const m = list[id]; if (!m) return null;
  return { photo: `/media/${id}.jpg`, video: `/media/${id}.mp4`, title: m.title, source: m.source, pos: m.pos ?? '50% 50%' };
}
export type Media = NonNullable<ReturnType<typeof mediaOf>>;
