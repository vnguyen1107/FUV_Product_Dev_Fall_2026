import React from 'react';
import { Img, staticFile } from 'remotion';
import app from '../data/app.json';
import { PHONE } from '../lib/theme';
import { E, ramp } from '../lib/anim';

// Screens of the real prototype (version A), captured by scripts/capture.cjs at 3× with the position of the
// parts we point at. Nothing here is redrawn: the video only moves, crops and highlights real screens.
export const rectOf = (shot, key) => {
  const r = app.shots[shot] && app.shots[shot].rects[key];
  if (!r) throw new Error(`No rect "${key}" in screen "${shot}"`);
  return r;
};
export const grow = (r, by) => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2, r: r.r + by });
export const union = (a, b, radius) => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y, r: radius ?? a.r };
};

const src = (name) => staticFile(`app/${name}.jpg`);

export const Shot = ({ name, style }) => (
  <Img src={src(name)} style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, maxWidth: 'none', display: 'block', ...style }} />
);

// One part of a screen, cut out at any size (sharp up to 3×).
export const Crop = ({ name, rect, scale = 1, radius, style }) => (
  <div style={{ width: rect.w * scale, height: rect.h * scale, overflow: 'hidden', borderRadius: (radius ?? rect.r) * scale, position: 'relative', flex: 'none', ...style }}>
    <Img src={src(name)} style={{ position: 'absolute', left: -rect.x * scale, top: -rect.y * scale, width: PHONE.w * scale, height: PHONE.h * scale, maxWidth: 'none', display: 'block' }} />
  </div>
);

const DIM = 0.45; // measured from the captures: sheets darken the page behind by 45%
const DUR = { fade: 4, push: 9, sheet: 11, sheetDown: 8, stamp: 6, slideDown: 10 };

// steps: [{ at, shot, enter, dur, under, region }]
//   cut · fade · push (next page comes from the right) · sheet (bottom sheet slides up over `under`)
//   sheetDown (the previous sheet slides away, `shot` is the page behind) · stamp (a dialog lands; `region` is its box)
export const AppStack = ({ frame, steps }) => {
  let i = -1;
  for (let j = 0; j < steps.length; j++) if (frame >= steps[j].at) i = j;
  if (i < 0) return null;
  const st = steps[i];
  const prev = i > 0 ? steps[i - 1] : null;
  const dur = st.dur ?? DUR[st.enter] ?? 1;
  const t = (frame - st.at) / dur;
  if (!prev || st.enter === 'cut' || !st.enter || t >= 1) return <Shot name={st.shot} />;

  if (st.enter === 'fade') {
    return (
      <>
        <Shot name={prev.shot} />
        <Shot name={st.shot} style={{ opacity: E.out(t) }} />
      </>
    );
  }
  if (st.enter === 'push') {
    const e = E.outQuint(t);
    return (
      <>
        <Shot name={prev.shot} style={{ transform: `translateX(${-e * PHONE.w * 0.3}px)`, filter: `brightness(${1 - e * 0.12})` }} />
        <Shot name={st.shot} style={{ transform: `translateX(${(1 - e) * PHONE.w}px)`, boxShadow: '-12px 0 30px rgba(0,0,0,.18)' }} />
      </>
    );
  }
  if (st.enter === 'sheet') {
    const r = rectOf(st.shot, 'sheet');
    const e = E.outQuint(t);
    return (
      <>
        <Shot name={st.under || prev.shot} />
        <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${DIM * ramp(t, 0, 0.6)})` }} />
        <Crop name={st.shot} rect={r} radius={0} style={{ position: 'absolute', left: r.x, top: r.y + (1 - e) * (r.h + 20), borderRadius: `${r.r}px ${r.r}px 0 0` }} />
      </>
    );
  }
  if (st.enter === 'sheetDown') {
    const r = rectOf(prev.shot, 'sheet');
    const e = E.in(t);
    return (
      <>
        <Shot name={st.shot} />
        <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${DIM * (1 - ramp(t, 0.3, 1))})` }} />
        <Crop name={prev.shot} rect={r} radius={0} style={{ position: 'absolute', left: r.x, top: r.y + e * (r.h + 20), borderRadius: `${r.r}px ${r.r}px 0 0` }} />
      </>
    );
  }
  if (st.enter === 'stamp') {
    const r = st.region;
    const e = E.out(t);
    const s = 1.22 - 0.22 * e;
    return (
      <>
        <Shot name={st.under || prev.shot} />
        <Shot name={st.shot} style={{ opacity: ramp(t, 0, 0.7) }} />
        <div style={{ position: 'absolute', left: r.x, top: r.y, transform: `scale(${s})`, transformOrigin: '50% 55%', opacity: ramp(t, 0, 0.5), filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.3))' }}>
          <Crop name={st.shot} rect={r} />
        </div>
      </>
    );
  }
  if (st.enter === 'slideDown') {
    // the previous page drops away, the next one is already underneath
    const e = E.inOut(t);
    return (
      <>
        <Shot name={st.shot} />
        <Shot name={prev.shot} style={{ transform: `translateY(${e * PHONE.h}px)` }} />
      </>
    );
  }
  return <Shot name={st.shot} />;
};

// A pink ring around one part of the screen; `dim` darkens everything else (a spotlight).
export const Ring = ({ frame, rect, from, to, dim = 0, pad = 5, pulse = true }) => {
  if (frame < from || frame > to) return null;
  const a = Math.min(ramp(frame, from, from + 6), 1 - ramp(frame, to - 5, to, 0, 1, E.in));
  const r = grow(rect, pad);
  const beat = pulse ? 0.5 + 0.5 * Math.sin(((frame - from) / 15) * Math.PI * 2 - Math.PI / 2) : 0;
  const s = 1.08 - 0.08 * ramp(frame, from, from + 7);
  return (
    <div
      style={{
        position: 'absolute',
        left: r.x,
        top: r.y,
        width: r.w,
        height: r.h,
        borderRadius: Math.max(8, r.r),
        boxSizing: 'border-box',
        border: `2.5px solid rgba(236,47,149,${a})`,
        boxShadow: `0 0 0 ${2 + beat * 3}px rgba(236,47,149,${0.28 * a}), 0 0 ${14 + beat * 10}px rgba(236,47,149,${0.55 * a}), 0 0 0 2000px rgba(24,6,30,${dim * a})`,
        transform: `scale(${s})`,
        zIndex: 10,
        pointerEvents: 'none',
      }}
    />
  );
};
