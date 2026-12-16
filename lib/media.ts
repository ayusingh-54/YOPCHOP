import media from '@/data/media.json';

/** Each pack's profile photo and video: public/media/<pack>.jpg and .mp4. */
const list = media as Record<string, { pos?: string }>;
export function mediaOf(id: string) {
  const m = list[id]; if (!m) return null;
  return { photo: `/media/${id}.jpg`, video: `/media/${id}.mp4`, pos: m.pos ?? '50% 50%' };
}
export type Media = NonNullable<ReturnType<typeof mediaOf>>;
