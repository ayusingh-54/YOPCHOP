import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { orders, PRIVATE } from '@/lib/server/db';
import { isAdmin } from '@/lib/server/security';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

/** Payment screenshots are only ever shown to the signed-in shop owner. */
export async function GET(_req: Request, { params }: RouteContext<'/api/admin/shot/[id]'>) {
  if (!(await isAdmin())) return new Response('Sign in first.', { status: 401 });
  const o = orders.get((await params).id); if (!o) return new Response('No such order.', { status: 404 });
  const ext = o.shot.split('.').pop() ?? '';
  try {
    return new Response(readFileSync(join(PRIVATE, 'uploads', o.shot)), { headers: { 'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'private, no-store', 'Content-Security-Policy': "default-src 'none'" } });
  } catch { return new Response('The screenshot file is missing.', { status: 404 }); }
}
