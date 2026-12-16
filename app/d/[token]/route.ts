import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LINK_USES } from '@/lib/config';
import { orders, PRIVATE } from '@/lib/server/db';
import { sha } from '@/lib/server/security';

/** The download link from the email. Only a hash of it is stored, so the database alone can't be used to download. */
export async function GET(req: Request, { params }: RouteContext<'/d/[token]'>) {
  const t = (await params).token, o = /^[A-Za-z0-9_-]{20,64}$/.test(t) ? orders.byLink(sha(t)) : null;
  const problem = (why: string) => Response.redirect(new URL(`/link-problem?why=${why}${o ? `&order=${o.id}&k=${o.key}` : ''}`, req.url), 303);
  if (!o || o.state !== 'sent') return problem('unknown');
  if ((o.linkExpires ?? 0) < Date.now()) return problem('expired');
  if (o.downloads >= LINK_USES) return problem('used');
  let zip: Buffer; try { zip = readFileSync(join(PRIVATE, 'dist', `${o.pack}.zip`)); } catch { console.error('[download] missing pack file', o.pack); return problem('missing'); }
  orders.counted(o.id);
  return new Response(new Uint8Array(zip), { headers: {
    'Content-Type': 'application/zip', 'Content-Length': String(zip.length),
    'Content-Disposition': `attachment; filename="yapchop-${o.pack}.zip"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex',
  } });
}
