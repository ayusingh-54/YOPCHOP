'use client';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function FindOrder() {
  const router = useRouter(), [id, setId] = useState(''), [email, setEmail] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function go(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    const r = await fetch('/api/orders/find', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, email }) }).catch(() => null);
    const b = await r?.json().catch(() => ({}));
    if (r?.ok) return router.push(`/order/${b.id}?k=${b.key}`);
    setBusy(false); setError(b?.error ?? 'No connection. Try again.');
  }
  return (
    <form onSubmit={go} style={{ display: 'grid', gap: 16 }}>
      <div className="two">
        <div className="field"><label htmlFor="oid">Order number</label><input id="oid" className="input mono" value={id} onChange={(e) => setId(e.target.value)} placeholder="YC-7K3P9Q" required autoCapitalize="characters" /></div>
        <div className="field"><label htmlFor="oem">Email used</label><input id="oem" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={busy} style={{ justifySelf: 'start' }}>{busy ? 'Finding…' : 'Show my order'}</button>
    </form>
  );
}
