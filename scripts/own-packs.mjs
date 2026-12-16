// Packs Yapchop wrote itself live as plain folders in private/own/<pack>/ (README.txt, LICENSE.txt,
// CREDITS.txt, any extra .txt files, and skills/<skill>/...). This turns each into private/packs/<pack>.zip
// in the same shape as the open-source packs (one ZIP per skill inside), so scripts/packs.mjs treats them alike.
// It runs before packs.mjs (npm run packs). The folders stay out of git: the repository is public.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { zipSync } from 'fflate';

const root = resolve(import.meta.dirname, '..'), own = join(root, 'private/own'), out = join(root, 'private/packs');
if (!existsSync(own)) process.exit(0);
mkdirSync(out, { recursive: true });
const walk = (dir) => readdirSync(dir).flatMap((n) => statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]);
const FIXED = [2026, 0, 1]; // fixed file dates, so an unchanged pack builds byte-identical ZIPs

for (const id of readdirSync(own).filter((n) => statSync(join(own, n)).isDirectory())) {
  const dir = join(own, id), files = {};
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.txt'))) files[`${id}/${f}`] = [readFileSync(join(dir, f)), { mtime: new Date(...FIXED) }];
  for (const skill of readdirSync(join(dir, 'skills'))) {
    const base = join(dir, 'skills', skill), inner = {};
    for (const f of walk(base)) inner[`${skill}/${relative(base, f).replaceAll('\\', '/')}`] = [readFileSync(f), { mtime: new Date(...FIXED) }];
    files[`${id}/${skill}.zip`] = [zipSync(inner, { level: 9 }), { level: 0, mtime: new Date(...FIXED) }];
  }
  writeFileSync(join(out, `${id}.zip`), zipSync(files, { level: 9 }));
  console.log(`own pack ${id}: ${Object.keys(files).filter((k) => k.endsWith('.zip')).length} skills → private/packs/${id}.zip`);
}
