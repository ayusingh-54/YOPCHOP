'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';

type Props = { pack: { id: string; title: string }; upi: { id: string; name: string; link: string; qr: string }; price: string; minutes: number; testMode: boolean };
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const MAX = 4 * 1024 * 1024; // the host refuses uploads over about 4.5 MB
const RAW_MAX = 25 * 1024 * 1024;

/** Big screenshots are redrawn smaller as JPEG in the browser: still readable, and well under the upload limit. */
async function shrink(f: File): Promise<File> {
  if (f.size <= 1.5 * 1024 * 1024) return f;
  const img = await createImageBitmap(f).catch(() => null); if (!img) return f;
  const k = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height); img.close();
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.86));
  return blob && blob.size < f.size ? new File([blob], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f;
}

/** Three short steps on one page: who you are, pay, send the screenshot. Nothing is saved until the last step. */
export function Checkout({ pack, upi, price, minutes, testMode }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(1), [name, setName] = useState(''), [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false), [copied, setCopied] = useState(false);
  const [shot, setShot] = useState<File | null>(null), [preview, setPreview] = useState(''), [over, setOver] = useState(false);
  const [utr, setUtr] = useState(''), [agree, setAgree] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const payRef = useRef<HTMLHeadingElement>(null), shotRef = useRef<HTMLHeadingElement>(null);

  const nameErr = name.trim().length < 2 ? 'Enter your name.' : '', emailErr = !EMAIL.test(email.trim()) ? 'Enter an email address like name@gmail.com.' : '';
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => { (step === 2 ? payRef : step === 3 ? shotRef : null)?.current?.focus(); }, [step]);

  const details = (e: FormEvent) => { e.preventDefault(); setTouched(true); if (!nameErr && !emailErr) setStep(2); };
  const pick = async (raw: File | undefined | null) => {
    setError(''); if (!raw) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(raw.type)) return setError('The screenshot must be a PNG, JPG or WebP image.');
    if (raw.size > RAW_MAX) return setError('That file is too big for a screenshot. Take a normal screenshot of the payment and send that.');
    const f = await shrink(raw);
    if (f.size > MAX) return setError('That image is over 4 MB. Crop it to the payment details and try again.');
    setShot(f); setPreview(URL.createObjectURL(f));
  };
  const copy = async () => { try { await navigator.clipboard.writeText(upi.id); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* the ID is on screen to type */ } };
  async function submit(e: FormEvent) {
    e.preventDefault(); setError('');
    if (!shot) return setError('Add the screenshot of your payment.');
    if (!agree) return setError('Tick the box to confirm you paid.');
    setBusy(true);
    const f = new FormData(e.currentTarget as HTMLFormElement);
    f.set('pack', pack.id); f.set('name', name.trim()); f.set('email', email.trim()); f.set('shot', shot);
    try {
      const r = await fetch('/api/orders', { method: 'POST', body: f }), b = await r.json().catch(() => ({}));
      if (!r.ok) { setBusy(false); return setError(b.error ?? (r.status === 413 ? 'That screenshot is too big to send. Crop it to the payment details and try again.' : 'The order did not go through. Try again.')); }
      router.push(`/order/${b.id}?k=${b.key}&new=1`);
    } catch { setBusy(false); setError('No connection. Check your internet and try again.'); }
  }

  return (
    <div>
      <h1 className="h2" style={{ marginBottom: 20 }}>Get the {pack.title} pack</h1>
      {testMode && <p className="note" style={{ marginBottom: 16 }}><b>Test mode:</b> no UPI ID is set yet, so there is no real QR code. Orders still go through so you can try the whole flow. Add <code>UPI_ID</code> to <code>.env.local</code> before going live.</p>}

      <form className="panel" data-done={step > 1} onSubmit={details} noValidate>
        <div className="panel-head"><span className="n">{step > 1 ? '✓' : '1'}</span><h2>Your details</h2>{step > 1 && <button type="button" className="edit" onClick={() => setStep(1)}>Change</button>}</div>
        {step === 1 ? (
          <>
            <div className="two">
              <div className="field"><label htmlFor="name">Name</label><input id="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={touched && !!nameErr} aria-describedby="name-err" maxLength={80} />{touched && nameErr && <span id="name-err" className="err">{nameErr}</span>}</div>
              <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={touched && !!emailErr} aria-describedby="email-hint" maxLength={120} />{touched && emailErr ? <span id="email-hint" className="err">{emailErr}</span> : <span id="email-hint" className="hint">The ZIP is sent here. Check it’s right.</span>}</div>
            </div>
            <button className="btn" type="submit" style={{ justifySelf: 'start' }}>Continue to payment</button>
          </>
        ) : <p className="muted">{name} · {email}</p>}
      </form>

      <section className="panel" data-off={step < 2} data-done={step > 2} aria-labelledby="pay-h">
        <div className="panel-head"><span className="n">{step > 2 ? '✓' : '2'}</span><h2 id="pay-h" ref={payRef} tabIndex={-1}>Pay {price} by UPI</h2>{step > 2 && <button type="button" className="edit" onClick={() => setStep(2)}>Show QR again</button>}</div>
        {step === 2 && (
          <>
            <div className="pay">
              <div className="qr">{upi.qr ? <img src={upi.qr} alt={`UPI QR code to pay ${price} to ${upi.id}`} /> : <span>The QR code appears here once the shop’s UPI ID is set.</span>}</div>
              <div className="pay-info">
                <p>Scan with any UPI app. The amount is filled in for you: <b>{price}</b>.</p>
                {upi.id && <div className="upi-id"><code>{upi.id}</code><button type="button" className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button></div>}
                {upi.link && <a className="btn btn-ghost btn-sm upi-open" href={upi.link}>Open my UPI app</a>}
                <p className="apps">GPay · PhonePe · Paytm · BHIM · any bank app</p>
              </div>
            </div>
            <p className="note note-blue">After paying, take a screenshot of the success screen. It should show the amount, the date and the UPI reference number.</p>
            <button className="btn" type="button" onClick={() => setStep(3)} style={{ justifySelf: 'start' }}>I’ve paid, next</button>
          </>
        )}
      </section>

      <form className="panel" data-off={step < 3} onSubmit={submit} aria-labelledby="shot-h" noValidate>
        <div className="panel-head"><span className="n">3</span><h2 id="shot-h" ref={shotRef} tabIndex={-1}>Send the payment screenshot</h2></div>
        {step === 3 && (
          <>
            {shot ? (
              <div className="shot">{preview && <img src={preview} alt="Your payment screenshot" />}<div><b>{shot.name}</b><span className="muted">{(shot.size / 1024).toFixed(0)} KB</span></div><button type="button" className="copy" onClick={() => { setShot(null); setPreview(''); }}>Change</button></div>
            ) : (
              <label className="drop" data-over={over} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0])} aria-label="Choose your payment screenshot" />
                <b>Choose the screenshot</b><span>or drop it here · PNG, JPG or WebP</span>
              </label>
            )}
            <div className="field"><label htmlFor="utr">UPI reference number <span className="muted">(optional)</span></label><input id="utr" name="utr" className="input" inputMode="numeric" value={utr} onChange={(e) => setUtr(e.target.value)} maxLength={30} placeholder="12 digits, e.g. 4321 8765 0912" /><span className="hint">Speeds up the check. Find it in the payment details as UTR or UPI Ref. No.</span></div>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>I paid {price} for the {pack.title} pack and agree to the <Link href="/terms" target="_blank">terms and refund policy</Link>.</span></label>
            {error && <p className="err" role="alert">{error}</p>}
            <button className="btn btn-dark btn-block" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send for checking'}</button>
            <p className="muted" style={{ fontSize: 14, textAlign: 'center' }}>We check it by hand and email your ZIP within {minutes} minutes.</p>
          </>
        )}
      </form>
    </div>
  );
}
