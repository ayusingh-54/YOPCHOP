import 'server-only';
import { BlobNotFoundError, get, put } from '@vercel/blob';

/**
 * Payment screenshots and the pack ZIPs buyers download live in a private Vercel Blob store
 * (BLOB_READ_WRITE_TOKEN, added when the store was connected to the project). Nothing here has a public URL.
 *   shots/<order>.<ext>   payment screenshots
 *   packs/<pack>.zip      the delivered ZIPs, uploaded with `npm run packs:upload`
 */
const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

export async function saveShot(name: string, bytes: Uint8Array) {
  await put(`shots/${name}`, Buffer.from(bytes), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: TYPES[name.split('.').pop() ?? ''] ?? 'application/octet-stream' });
}

/** The file's stream and size, or null when it isn't there. */
async function read(pathname: string) {
  try {
    const r = await get(pathname, { access: 'private' });
    return r && r.statusCode === 200 ? { stream: r.stream, size: r.blob.size, type: r.blob.contentType } : null;
  } catch (e) {
    if (e instanceof BlobNotFoundError) return null;
    throw e;
  }
}
export const readShot = (name: string) => read(`shots/${name}`);
export const readPack = (pack: string) => read(`packs/${pack}.zip`);
