'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function AdminLogin() {
  const router = useRouter(), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function go(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }).catch(() => null);
    if (r?.ok) return router.refresh();
    setBusy(false); setError((await r?.json().catch(() => null))?.error ?? 'No connection.');
  }
  return (
    <form className="panel" onSubmit={go}>
      <h1 className="h3">Orders</h1>
      <div className="field"><label htmlFor="pw">Admin password</label><input id="pw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus /></div>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

export function SignOut() {
  const router = useRouter();
  return <button className="btn btn-ghost btn-sm" onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }); router.refresh(); }}>Sign out</button>;
}

/** Sends one test email to the admin address. */
export function TestMail() {
  const [state, setState] = useState<'' | 'busy' | 'ok'>(''), [error, setError] = useState('');
  async function go() {
    setState('busy'); setError('');
    const r = await fetch('/api/admin/test-mail', { method: 'POST' }).catch(() => null), b = await r?.json().catch(() => null);
    if (r?.ok) setState('ok'); else { setState(''); setError(b?.error ?? 'Couldn’t reach the server. Try again.'); }
  }
  return (
    <span className="test-mail">
      <button className="btn btn-ghost btn-sm" onClick={go} disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : state === 'ok' ? 'Sent. Check your inbox' : 'Send test email'}</button>
      {error && <span className="err" role="alert">{error}</span>}
    </span>
  );
}

/** Send (or send again) and Problem, with the link shown when email is not set up. */
export function OrderActions({ id, state }: { id: string; state: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(''), [link, setLink] = useState(''), [msg, setMsg] = useState(''), [error, setError] = useState('');
  const [asking, setAsking] = useState(false), [note, setNote] = useState(''), [copied, setCopied] = useState(false);
  async function act(action: 'approve' | 'reject') {
    if (action === 'approve' && state === 'sent' && !confirm('Send a new link? The old link will stop working.')) return;
    setBusy(action); setError(''); setMsg('');
    const r = await fetch(`/api/admin/orders/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, note }) }).catch(() => null);
    const b = await r?.json().catch(() => null); setBusy('');
    if (!r?.ok) return setError(b?.error ?? 'No connection.');
    if (b.link) setLink(b.link);
    setMsg(b.warning ?? (action === 'approve' ? (b.emailed ? 'Sent. The buyer has the link.' : 'Link made. Email isn’t set up: copy it and send it to the buyer.') : (b.emailed ? 'Marked. The buyer was emailed.' : 'Marked. Email isn’t set up: tell the buyer yourself.')));
    setAsking(false); if (b.emailed || action === 'reject') router.refresh();
  }
  const copy = async () => { await navigator.clipboard.writeText(link).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {asking ? (
        <div className="actions">
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="What’s wrong? e.g. No ₹150 payment found at that time." aria-label="Message to the buyer" maxLength={400} />
          <button className="btn btn-sm btn-dark" disabled={!!busy} onClick={() => act('reject')}>{busy ? 'Saving…' : 'Tell the buyer'}</button>
          <button className="btn btn-sm btn-ghost" onClick={() => setAsking(false)}>Cancel</button>
        </div>
      ) : (
        <div className="actions">
          <button className="btn btn-sm" disabled={!!busy} onClick={() => act('approve')}>{busy === 'approve' ? 'Sending…' : state === 'sent' ? 'Send a new link' : 'Payment OK, send pack'}</button>
          {state !== 'sent' && <button className="btn btn-sm btn-ghost" disabled={!!busy} onClick={() => setAsking(true)}>{state === 'rejected' ? 'Change message' : 'Problem with payment'}</button>}
        </div>
      )}
      {link && <div className="sent-link"><code>{link}</code><button className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button><button className="copy" onClick={() => router.refresh()}>Done</button></div>}
      {msg && <p className="ok-line" role="status">{msg}</p>}
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}
