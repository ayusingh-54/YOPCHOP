import { mail, mailReady } from '@/lib/server/mail';
import { isAdmin, sameOrigin } from '@/lib/server/security';

/** Sends one test email to ADMIN_EMAIL and reports what the mail server said if it fails. */
export async function POST() {
  if (!(await sameOrigin())) return Response.json({ error: 'Use the admin page on this website.' }, { status: 403 });
  if (!(await isAdmin())) return Response.json({ error: 'Sign in to the admin page first.' }, { status: 401 });
  const to = process.env.ADMIN_EMAIL;
  if (!to) return Response.json({ error: 'ADMIN_EMAIL is not set.' }, { status: 400 });
  if (!mailReady()) return Response.json({ error: 'Email isn’t set up: SMTP_HOST, SMTP_USER and SMTP_PASS are all needed.' }, { status: 400 });
  try { await mail.test(to); return Response.json({ ok: true, to: to.replace(/^(.{2})[^@]*/, '$1•••') }); }
  catch (e) {
    console.error('[mail test]', e);
    const why = e instanceof Error ? e.message : String(e);
    const error = /535|BadCredentials|Invalid login/i.test(why)
      ? 'Gmail refused the password. SMTP_PASS must be a 16-letter app password from myaccount.google.com/apppasswords (2-Step Verification must be on), not your normal Gmail password.'
      : `The mail server refused it: ${why.split('\n')[0].slice(0, 160)}`;
    return Response.json({ error }, { status: 502 });
  }
}
