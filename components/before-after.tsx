'use client';
import { useEffect, useRef, useState } from 'react';

type Clip = { src: string; poster: string; label: string; note: string };

/**
 * The raw recording and the finished Reel, played together. Both start when the block scrolls into view
 * (unless the visitor prefers reduced motion), "Play both again" restarts them in sync, and the Reel's
 * sound can be switched on. The raw clip has no sound.
 */
export function BeforeAfter({ before, after }: { before: Clip; after: Clip }) {
  const box = useRef<HTMLDivElement>(null), a = useRef<HTMLVideoElement>(null), b = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false), [sound, setSound] = useState(false), [progress, setProgress] = useState(0);

  const play = (restart = false) => {
    for (const v of [a.current, b.current]) { if (!v) continue; if (restart) v.currentTime = 0; v.play().catch(() => {}); }
    setPlaying(true);
  };
  const pause = () => { a.current?.pause(); b.current?.pause(); setPlaying(false); };

  useEffect(() => {
    const el = box.current; if (!el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.45 });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => { if (b.current) b.current.muted = !sound; }, [sound]);

  return (
    <div className="ba" ref={box}>
      <figure className="ba-before">
        <div className="ba-screen ba-wide">
          <video ref={a} src={before.src} poster={before.poster} muted loop playsInline preload="metadata" aria-label={before.label} />
        </div>
        <figcaption><b>{before.label}</b><span>{before.note}</span></figcaption>
      </figure>
      <div className="ba-arrow" aria-hidden="true"><span /></div>
      <figure className="ba-after">
        <div className="ba-screen ba-phone">
          <video ref={b} src={after.src} poster={after.poster} muted loop playsInline preload="metadata" aria-label={after.label}
            onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} />
          <i className="ba-progress" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <figcaption><b>{after.label}</b><span>{after.note}</span></figcaption>
      </figure>
      <div className="ba-controls">
        <button type="button" className="btn btn-sm" onClick={() => play(true)}>Play both again</button>
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => (playing ? pause() : play())}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" className="btn btn-sm btn-ghost" aria-pressed={sound} onClick={() => { setSound(!sound); if (!playing) play(); }}>{sound ? 'Sound on' : 'Sound off'}</button>
      </div>
    </div>
  );
}
