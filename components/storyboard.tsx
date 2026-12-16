'use client';
import { useEffect, useRef, useState } from 'react';

export type Beat = { time: string; name: string; shot: string; line: string; label?: string };

const STEP_MS = 3200;

/**
 * The six shots of a 30-second explainer, as a storyboard you can step through. It advances on its own
 * while on screen (paused on hover or focus, and off for reduced motion); click a shot to jump to it.
 */
export function Storyboard({ beats, title }: { beats: Beat[]; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0), [auto, setAuto] = useState(false), [held, setHeld] = useState(false);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      setAuto(e.isIntersecting && !still);
    }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || held) return;
    const t = setTimeout(() => setOn((n) => (n + 1) % beats.length), STEP_MS);
    return () => clearTimeout(t);
  }, [auto, held, on, beats.length]);

  const b = beats[on];
  return (
    <div className="sb" ref={box} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="sb-phone" aria-hidden="true">
        <HobScene beat={on} />
        <div className="sb-shade" />
        {b.label && <p className="sb-label" key={`l${on}`}><span>{b.label}</span></p>}
        <p className="sb-line" key={`c${on}`}>“{b.line}”</p>
        <ol className="sb-ticks">{beats.map((x, i) => <li key={x.time} data-on={i === on || undefined} data-done={i < on || undefined} style={{ ['--d' as string]: `${STEP_MS}ms` }} data-run={(i === on && auto && !held) || undefined} />)}</ol>
      </div>
      <div className="sb-list">
        <p className="sb-title">{title}</p>
        <ol role="tablist" aria-label="Shots">
          {beats.map((x, i) => (
            <li key={x.time}>
              <button type="button" role="tab" aria-selected={i === on} onClick={() => setOn(i)}>
                <small>{x.time}</small><b>{x.name}</b><span>{x.shot}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/**
 * The worked example, drawn: an induction hob that turns to glass, shows its coil, sends out a field,
 * and heats a pan from inside. Each shot is a state; CSS moves between them.
 */
function HobScene({ beat }: { beat: number }) {
  return (
    <div className="hs" data-beat={beat}>
      <div className="hs-stage">
        <div className="hs-hob">
          <i className="hs-coil" />
          <i className="hs-ring" /><i className="hs-ring hs-ring-2" /><i className="hs-ring hs-ring-3" />
          <i className="hs-warm" />
        </div>
        <div className="hs-pan"><i className="hs-pan-body" /><i className="hs-pan-base" /><i className="hs-pan-handle" /></div>
      </div>
    </div>
  );
}
