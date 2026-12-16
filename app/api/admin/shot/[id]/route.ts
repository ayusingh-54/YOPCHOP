import { orders } from '@/lib/server/db';
import { readShot } from '@/lib/server/files';
import { isAdmin } from '@/lib/server/security';

/** Payment screenshots are only ever shown to the signed-in shop owner. */
export async function GET(_req: Request, { params }: RouteContext<'/api/admin/shot/[id]'>) {
  if (!(await isAdmin())) return new Response('Sign in first.', { status: 401 });
  const o = await orders.get((await params).id); if (!o) return new Response('No such order.', { status: 404 });
  const f = await readShot(o.shot); if (!f) return new Response('The screenshot file is missing.', { status: 404 });
  return new Response(f.stream, { headers: { 'Content-Type': f.type, 'Cache-Control': 'private, no-store', 'Content-Security-Policy': "default-src 'none'" } });
}
