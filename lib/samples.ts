import 'server-only';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Drop public/samples/<pack>.mp4 (and optionally <pack>.jpg as its first frame) and that pack shows the video
 * instead of the drawn sample. The version stamp changes with the file, so browsers never show an old one.
 */
export function sampleOf(id: string) {
  const at = (ext: string) => { const f = join(/* turbopackIgnore: true */ process.cwd(), 'public/samples', `${id}.${ext}`); return existsSync(f) ? `/samples/${id}.${ext}?v=${Math.round(statSync(f).mtimeMs / 1000).toString(36)}` : null; };
  return { video: at('mp4'), poster: at('jpg') };
}
