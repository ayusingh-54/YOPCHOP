// npm run packs
// Reads the original pack ZIPs in private/packs, writes the catalogue the website shows (data/packs.json)
// and the ZIPs buyers receive (private/dist/<pack>.zip). Each delivered ZIP keeps every original file and
// adds LICENSE.txt and CREDITS.txt, because the MIT licence asks for its notice to travel with every copy.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

const root = resolve(import.meta.dirname, '..'), src = join(root, 'private/packs'), out = join(root, 'private/dist');
mkdirSync(out, { recursive: true }); mkdirSync(join(root, 'data'), { recursive: true });
const licence = readFileSync(join(root, 'private/LICENSE-upstream.txt'), 'utf8');
const overrides = JSON.parse(readFileSync(join(root, 'data/overrides.json'), 'utf8'));

const WORDS = { ai: 'AI', seo: 'SEO', ugc: 'UGC', kpis: 'KPIs', dm: 'DM', x: 'X', ab: 'A/B', capcut: 'CapCut', heygen: 'HeyGen', 'veo': 'Veo', and: 'and', to: 'to', of: 'of', in: 'in', bio: 'bio', opus: 'Opus' };
const nameOf = (id) => id.split('-').map((w, i) => WORDS[w] && (i > 0 || !/^(and|to|of|in)$/.test(w)) ? WORDS[w] : w.charAt(0).toUpperCase() + w.slice(1)).join(' ').replace('Experimentation and A/B Testing', 'Experiments and A/B tests');
function front(md) {
  const m = /^---\n([\s\S]*?)\n---/.exec(md.replace(/\r/g, '')); if (!m) return {};
  const desc = /description:\s*(?:>-?|\|)?\s*\n?([\s\S]*?)(?=\n[a-z_]+:|$)/.exec(m[1])?.[1].replace(/\s+/g, ' ').trim() ?? '';
  return { name: /name:\s*(.+)/.exec(m[1])?.[1].trim(), desc };
}
/** One plain line from a description written for the AI ("Use to write …. Run when …"). */
function line(desc) {
  let s = desc.replace(/^["']|["']$/g, '').replace(/^Use (FIRST, before any other social media skill, )?(to|when|for)\s+/i, '').replace(/^The\s+/, '');
  s = s.split(/(?<=[a-z0-9)"”])\.\s|\s—\s|\s--\s|\s-\s/)[0].replace(/\s*\([^)]*\)/g, '').trim();
  if (s.length > 150) s = `${s.slice(0, 147).replace(/[\s,;:]+\S*$/, '')}…`;
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/\.$/, '');
}

const packs = [];
for (const file of readdirSync(src).filter((f) => f.endsWith('.zip')).sort()) {
  const id = file.replace(/\.zip$/, ''), files = unzipSync(readFileSync(join(src, file)));
  const readme = strFromU8(files[`${id}/README.txt`] ?? new Uint8Array()).replace(/\r/g, '');
  const [title, tagline] = readme.split('\n')[0].split(' — ').map((s) => s.trim());
  const blurb = readme.split('\n').slice(2).join('\n').split('\n\n')[0].replace(/\s+/g, ' ').trim();
  const order = [...readme.matchAll(/^\s+\d+\.\s+([a-z0-9-]+)\.zip/gm)].map((m) => m[1]);
  const skills = Object.keys(files).filter((k) => k.endsWith('.zip')).map((k) => {
    const sid = k.split('/').pop().replace(/\.zip$/, ''), inner = unzipSync(files[k]), md = Object.entries(inner).find(([n]) => n.endsWith('SKILL.md'));
    const f = md ? front(strFromU8(md[1])) : {}; return { id: sid, name: overrides.names?.[sid] ?? nameOf(sid), line: overrides.lines?.[sid] ?? line(f.desc ?? ''), files: Object.keys(inner).filter((n) => !n.endsWith('/')).length };
  }).sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
  // Our own packs bring their own LICENSE.txt and CREDITS.txt; only the open-source ones get the MIT notice.
  const own = Boolean(files[`${id}/LICENSE.txt`]);
  const credits = `${title}\n\nThese skills come from the open-source Social Media Skills project by Frank Heijdenrijk,\nreleased under the MIT licence (see LICENSE.txt): https://github.com/social-media-skills/skills\nPacked and delivered by Yapchop.\n`;
  writeFileSync(join(out, file), zipSync(own ? files : { ...files, [`${id}/LICENSE.txt`]: strToU8(licence), [`${id}/CREDITS.txt`]: strToU8(credits) }, { level: 9 }));
  packs.push({ id, title, tagline, blurb, ...(own ? { own: true } : {}), order: order.length ? order : skills.map((s) => s.id), skills, ...(overrides.packs?.[id] ?? {}) });
}
packs.sort((a, b) => (a.rank ?? 50) - (b.rank ?? 50) || a.title.localeCompare(b.title));
writeFileSync(join(root, 'data/packs.json'), `${JSON.stringify(packs, null, 1)}\n`);
console.log(`${packs.length} packs, ${packs.reduce((n, p) => n + p.skills.length, 0)} skills → data/packs.json and private/dist/`);
