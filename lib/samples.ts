import samples from '@/data/samples.json';

/**
 * Drop public/samples/<pack>.mp4 (and optionally <pack>.jpg as its first frame) and that pack shows the video
 * instead of the drawn sample. scripts/samples.mjs lists them before every dev start and build.
 */
const list = samples as Record<string, { video: string; poster: string | null }>;
export const sampleOf = (id: string) => list[id] ?? { video: null, poster: null };
