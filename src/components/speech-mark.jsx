import React, { useEffect, useRef } from 'react';
import { seg } from './primitives.jsx';

// SPEECH — the chat's mark: a square speech bubble with three bars.
// At rest they ripple once every few seconds, like someone about to type;
// while `talking` they move as speech. Square on purpose, so it never reads as
// a second copy of the round Watch logo in the nav.

const BUBBLE = 'M-43 -43H41V44L17 22H-43Z';
const REST_LOOP = 3.4; // seconds

const quiet = (t, i) => 0.34 + 0.66 * Math.sin(Math.PI * seg(t % REST_LOOP, 0.3 + i * 0.16, 0.72 + i * 0.16));
const loud = (t, i) => 0.3 + 0.7 * Math.abs(Math.sin(t * (7.1 + i * 1.7) + i * 2.1));

export function SpeechMark({ size = 64, talking = false, shadow = true }) {
  const bars = useRef([]);
  const talkingRef = useRef(talking);
  talkingRef.current = talking;

  useEffect(() => {
    const draw = (t, level) => bars.current.forEach((el, i) => {
      if (!el) return;
      const h = quiet(t, i) + (loud(t, i) - quiet(t, i)) * level;
      const pose = `translate(${-24 + i * 23} -10) scale(1 ${h.toFixed(2)})`;
      if (el.__pose !== pose) { el.__pose = pose; el.setAttribute('transform', pose); }
    });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(0, 0); return undefined; }

    const start = performance.now();
    let prev = start;
    let level = 0;
    let raf = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      level += ((talkingRef.current ? 1 : 0) - level) * (1 - Math.exp(-dt * 10));
      draw((now - start) / 1000, level);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ display: 'block', overflow: 'visible', flexShrink: 0 }} aria-hidden="true">
      {shadow && <path d={BUBBLE} fill="var(--red)" transform="translate(7 7)" />}
      <path d={BUBBLE} fill="var(--ink)" stroke="var(--cream)" strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { bars.current[i] = el; }}>
          <rect x="-7" y="-23" width="14" height="46" fill={i === 1 ? 'var(--red)' : 'var(--cream)'} />
        </g>
      ))}
    </svg>
  );
}
