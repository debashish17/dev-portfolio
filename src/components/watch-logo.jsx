import React, { useEffect, useRef } from 'react';
import { clamp, seg } from './primitives.jsx';

// WATCH — the site's logo, an eye.
//
//   WatchMark    the nav mark: glances around by itself, follows the pointer
//                or a finger, and looks the way the page is scrolling
//   WatchLoader  the same eye acting out the loading screen, driven by the
//                loader's own 0-1 progress
//
// The still version for favicons is src/logo.svg.
//
// Poses are written straight to SVG transforms from requestAnimationFrame, so
// neither mark causes React renders after mount.

const INK = 'var(--ink)', RED = 'var(--red)', CREAM = 'var(--cream)';

const inOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const overshoot = (x) => (x <= 0 ? 0 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
// One dip from 0 to 1 and back, over `dur`.
const dip = (t, at, dur) => Math.sin(Math.PI * seg(t, at, at + dur));
// Eases through [time, value] stops, taking `dur` to reach each one.
const track = (t, stops, dur) => stops.reduce(
  (v, [at, value], i) => (i ? v + (value - stops[i - 1][1]) * inOut(seg(t, at, at + dur)) : value), 0);

// The nav holds a pose far more often than it moves, so skip no-op DOM writes.
const setTransform = (el, value) => {
  if (el && el.__pose !== value) { el.__pose = value; el.setAttribute('transform', value); }
};
const n = (v) => v.toFixed(2);

let uid = 0;

function Eye({ parts, small }) {
  const clipId = useRef(`watch-${++uid}`).current;
  const white = small ? 56 : 48;
  const part = (name) => (el) => { parts.current[name] = el; };
  return (
    <g ref={part('all')}>
      {/* Keeps the mark off the loader's diagonal bars */}
      {!small && <circle r="90" fill={CREAM} />}
      <circle r="82" fill={INK} />
      <clipPath id={clipId}><circle r={white + 2} /></clipPath>
      <circle r={white} fill={CREAM} />
      <g clipPath={`url(#${clipId})`}>
        <g ref={part('pupil')}><circle r={small ? 28 : 24} fill={RED} /></g>
        <g ref={part('upper')}><rect x="-110" y="-150" width="220" height="150" fill={INK} /></g>
        <g ref={part('lower')}><rect x="-110" y="0" width="220" height="150" fill={INK} /></g>
      </g>
    </g>
  );
}

// x, y: gaze from -1 to 1. open: 0 shut, 0.65 at rest, 1 wide. tilt: lid angle.
const RESTING = 0.65;
function pose(parts, { x, y, open, tilt, scale = 1, small }) {
  const r = small ? 58 : 50;
  const lift = Math.min(1, open / RESTING);
  const wide = seg(open, RESTING, 1);
  setTransform(parts.all, `scale(${n(scale)}) translate(${n(x * 5)} ${n(y * 5)})`);
  setTransform(parts.pupil, `translate(${n(x * r * 0.46)} ${n(y * r * 0.44)})`);
  setTransform(parts.upper, `rotate(${n(tilt)}) translate(0 ${n(r * (0.3 - 0.6 * lift - 0.72 * wide))})`);
  setTransform(parts.lower, `rotate(${n(tilt)}) translate(0 ${n(r * (0.3 + 0.75 * lift) - 1.5)})`);
}

// ---------- LOADER ----------
// Opens, checks the counter top left, glances across, looks down as the name
// arrives, blinks, then looks up as the curtain lifts at 0.85.
export function WatchLoader({ progress: p }) {
  const parts = useRef({});
  useEffect(() => {
    const open = overshoot(seg(p, 0.335, 0.4))
      - 0.35 * inOut(seg(p, 0.44, 0.48))
      + 0.35 * inOut(seg(p, 0.85, 0.89));
    pose(parts.current, {
      scale: overshoot(seg(p, 0.16, 0.31)),
      x: track(p, [[0, 0], [0.44, -0.95], [0.54, 0.95], [0.64, 0]], 0.045),
      y: track(p, [[0, 0], [0.44, -0.7], [0.54, 0.25], [0.64, 1], [0.765, 0], [0.85, -1]], 0.045),
      tilt: track(p, [[0, -14], [0.44, 14], [0.54, -18], [0.64, 0]], 0.05),
      open: Math.max(0, open) * (1 - dip(p, 0.775, 0.06)),
    });
  }, [p]);
  return (
    <svg viewBox="-100 -100 200 200" width="290" height="290" style={{ position: 'absolute' }} aria-hidden="true">
      <Eye parts={parts} />
    </svg>
  );
}

// ---------- NAV ----------
const IDLE_LOOP = 9;            // seconds
const BLINKS = [2.5, 6.5, 6.9]; // seconds into the loop
const REST = { x: 0.6, y: 0.5, open: RESTING };

export function WatchMark({ size = 36 }) {
  const parts = useRef({});
  const svgRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pose(parts.current, { ...REST, tilt: -11, small: true });
      return undefined;
    }

    const eye = { ...REST, tilt: -11 };
    const pointer = { x: 0, y: 0, at: -Infinity };
    const scroll = { dir: 0, at: -Infinity, tops: new WeakMap() };
    const start = performance.now();
    let prev = start;
    let raf = 0;

    const onPointer = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = performance.now(); };
    // Each page owns its scroller, so listen in the capture phase.
    const onScroll = (e) => {
      const top = e.target.scrollTop;
      if (typeof top !== 'number') return;
      const delta = top - (scroll.tops.get(e.target) ?? 0);
      scroll.tops.set(e.target, top);
      if (Math.abs(delta) > 1) { scroll.dir = Math.sign(delta); scroll.at = performance.now(); }
    };

    const wants = (now, t) => {
      if (now - scroll.at < 700) return { x: 0.25, y: scroll.dir, open: 0.9 };
      if (now - pointer.at < 2200 && svgRef.current) {
        const b = svgRef.current.getBoundingClientRect();
        const dx = pointer.x - b.x - b.width / 2;
        const dy = pointer.y - b.y - b.height / 2;
        const d = Math.hypot(dx, dy) || 1;
        const reach = clamp(d / 60, 0, 1);
        return { x: (dx / d) * reach, y: (dy / d) * reach, open: d < 40 ? 1 : 0.75 };
      }
      // Left alone: the page, along the menu, back to the page.
      if (t > 2.6 && t < 5) return { x: 1, y: 0, open: RESTING };
      if (t >= 5 && t < 6.6) return { x: -0.5, y: 0.6, open: RESTING };
      return REST;
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = ((now - start) / 1000) % IDLE_LOOP;
      const to = wants(now, t);
      const k = 1 - Math.exp(-dt * 13);
      eye.x += (to.x - eye.x) * k;
      eye.y += (to.y - eye.y) * k;
      eye.open += (to.open - eye.open) * k;
      eye.tilt += (-18 * eye.x - eye.tilt) * k;
      const blink = Math.max(...BLINKS.map((at) => dip(t, at, 0.2)));
      pose(parts.current, { ...eye, open: eye.open * (1 - blink), small: true });
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll, { capture: true });
    };
  }, []);

  return (
    <svg ref={svgRef} viewBox="-88 -88 176 176" width={size} height={size} style={{ display: 'block', flexShrink: 0 }} aria-hidden="true">
      <Eye parts={parts} small />
    </svg>
  );
}
