// Runs before `dev` and `build`. Lists the sample videos in public/samples, so pages know which packs have one
// without reading the disk at request time (on Vercel, public/ isn't on the server's disk).
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..'), dir = join(root, 'public/samples'), out = {};
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir).filter((f) => f.endsWith('.mp4'))) {
  const id = f.slice(0, -4), v = (p) => Math.round(statSync(p).mtimeMs / 1000).toString(36), jpg = join(dir, `${id}.jpg`);
  out[id] = { video: `/samples/${id}.mp4?v=${v(join(dir, f))}`, poster: existsSync(jpg) ? `/samples/${id}.jpg?v=${v(jpg)}` : null };
}
writeFileSync(join(root, 'data/samples.json'), `${JSON.stringify(out, null, 1)}\n`);
console.log(`sample videos: ${Object.keys(out).length ? Object.keys(out).join(', ') : 'none yet'}`);
