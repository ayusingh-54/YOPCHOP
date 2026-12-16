'use client';
import { useEffect, useRef, useState } from 'react';
import type { Media } from '@/lib/media';

const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A profile photo that comes alive.
 * mode="hover": plays while the pointer (or keyboard focus) is on the card; on touch screens, while it's in view.
 * mode="cover": plays on its own, with a pause button. People who ask for reduced motion only see the photo.
 */
export function LiveMedia({ m, mode, className = '' }: { m: Media; mode: 'hover' | 'cover'; className?: string }) {
  const box = useRef<HTMLDivElement>(null), vid = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false), [paused, setPaused] = useState(false);

  const play = () => { const v = vid.current; if (!v || still()) return; v.play().then(() => setOn(true)).catch(() => {}); };
  const stop = (rewind: boolean) => { const v = vid.current; if (!v) return; v.pause(); if (rewind) v.currentTime = 0; setOn(false); };

  useEffect(() => {
    const el = box.current; if (!el) return;
    if (mode === 'cover') { play(); return; }
    const card = el.closest('a, article') ?? el;
    if (matchMedia('(hover: hover)').matches) {
      const enter = () => play(), leave = () => stop(true);
      card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
      card.addEventListener('focusin', enter); card.addEventListener('focusout', leave);
      return () => { card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave); card.removeEventListener('focusin', enter); card.removeEventListener('focusout', leave); };
    }
    const io = new IntersectionObserver(([e]) => (e.intersectionRatio > 0.7 ? play() : stop(false)), { threshold: [0, 0.7] });
    io.observe(el); return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once per element
  }, [mode]);

  const toggle = () => { if (paused) { setPaused(false); play(); } else { setPaused(true); stop(false); } };
  return (
    <div ref={box} className={`live ${on ? 'live-on' : ''} ${className}`} style={{ ['--pos' as string]: m.pos }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small local photos, already sized */}
      <img src={m.photo} alt="" loading={mode === 'cover' ? 'eager' : 'lazy'} decoding="async" />
      <video ref={vid} src={m.video} poster={m.photo} muted loop playsInline preload={mode === 'cover' ? 'auto' : 'none'} aria-hidden="true" tabIndex={-1} />
      {mode === 'hover' && <span className="live-dot" aria-hidden="true" />}
      {mode === 'cover' && <button type="button" className="live-btn" onClick={toggle} aria-label={paused || !on ? 'Play the video' : 'Pause the video'}>{paused || !on ? '▶' : '❚❚'}</button>}
    </div>
  );
}
