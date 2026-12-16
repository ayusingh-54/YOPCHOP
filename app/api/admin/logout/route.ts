import { endAdmin, sameOrigin } from '@/lib/server/security';

export async function POST() {
  if (!(await sameOrigin())) return Response.json({ error: 'Sign out from this website.' }, { status: 403 });
  await endAdmin(); return Response.json({ ok: true });
}
