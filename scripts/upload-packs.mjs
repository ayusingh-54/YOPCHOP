// npm run packs:upload
// Uploads the delivered ZIPs (private/dist, made by `npm run packs`) to the private Blob store as packs/<id>.zip.
// Needs BLOB_READ_WRITE_TOKEN, which `vercel env pull .env.local` puts in .env.local.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { put } from '@vercel/blob';

const dist = join(resolve(import.meta.dirname, '..'), 'private/dist');
if (!process.env.BLOB_READ_WRITE_TOKEN) { console.error('BLOB_READ_WRITE_TOKEN is missing. Run: vercel env pull .env.local'); process.exit(1); }
const files = readdirSync(dist).filter((f) => f.endsWith('.zip'));
for (const f of files) {
  await put(`packs/${f}`, readFileSync(join(dist, f)), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/zip' });
  console.log('uploaded', f);
}
console.log(`${files.length} packs in the Blob store.`);
