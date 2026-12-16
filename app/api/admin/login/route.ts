import { adminReady, caller, passwordOk, sameOrigin, startAdmin, tooMany } from '@/lib/server/security';

export async function POST(req: Request) {
  if (!(await sameOrigin())) return Response.json({ error: 'Sign in from this website.' }, { status: 403 });
  if (!adminReady()) return Response.json({ error: 'Set ADMIN_PASSWORD and SESSION_SECRET in .env.local, then restart the server.' }, { status: 503 });
  if (tooMany(`admin:${await caller()}`, 8, 15)) return Response.json({ error: 'Too many tries. Wait fifteen minutes.' }, { status: 429 });
  const b = await req.json().catch(() => null);
  if (!passwordOk(String(b?.password ?? ''))) return Response.json({ error: 'That password is not right.' }, { status: 401 });
  await startAdmin(); return Response.json({ ok: true });
}
