import { LINK_USES } from '@/lib/config';
import { orders } from '@/lib/server/db';
import { readPack } from '@/lib/server/files';
import { sha } from '@/lib/server/security';

/** The download link from the email. Only a hash of it is stored, so the database alone can't be used to download. */
export async function GET(req: Request, { params }: RouteContext<'/d/[token]'>) {
  const t = (await params).token, o = /^[A-Za-z0-9_-]{20,64}$/.test(t) ? await orders.byLink(sha(t)) : null;
  const problem = (why: string) => Response.redirect(new URL(`/link-problem?why=${why}${o ? `&order=${o.id}&k=${o.key}` : ''}`, req.url), 303);
  if (!o || o.state !== 'sent') return problem('unknown');
  if ((o.linkExpires ?? 0) < Date.now()) return problem('expired');
  const zip = await readPack(o.pack); if (!zip) { console.error('[download] pack file missing in Blob:', o.pack); return problem('missing'); }
  if (!(await orders.useDownload(o.id, LINK_USES))) { await zip.stream.cancel(); return problem('used'); }
  return new Response(zip.stream, { headers: {
    'Content-Type': 'application/zip', 'Content-Length': String(zip.size),
    'Content-Disposition': `attachment; filename="yapchop-${o.pack}.zip"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex',
  } });
}
