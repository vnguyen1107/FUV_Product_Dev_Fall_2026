import React from 'react';
import { Img, staticFile } from 'remotion';
import { DISPLAY, SCRIPT, UI } from '../fonts';
import { C, toScreen } from '../lib/theme';
import { E, lerp, ramp, spr } from '../lib/anim';
import { msg } from '../timeline.mjs';
import { BigBubble } from './BigBubble';
import { Crop } from './AppShot';

export const COL = 96; // left edge of the copy column

// in → hold → out, as { p: 0..1 presence, x: slide offset }
const inOut = (frame, at, out, slide = 70) => {
  const a = spr(frame, at, { damping: 16, stiffness: 150 });
  const b = ramp(frame, out, out + 8, 0, 1, E.in);
  return { opacity: Math.min(1, a * 1.6) * (1 - b), x: (1 - a) * -slide - b * slide };
};

export const Wordmark = ({ size = 1, color = '#fff' }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 * size, color }}>
    <Img src={staticFile('brand/momo-logo-clean.png')} style={{ width: 118 * size, height: 118 * size, borderRadius: 28 * size, boxShadow: `0 ${14 * size}px ${34 * size}px rgba(80,0,60,.4)` }} />
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 * size, whiteSpace: 'nowrap' }}>
      <span style={{ font: `700 ${132 * size}px/1 ${SCRIPT}`, position: 'relative', top: 4 * size }}>Quỹ</span>
      <span style={{ font: `800 ${98 * size}px/1 ${DISPLAY}`, letterSpacing: -2.5 * size }}>MoMo</span>
    </div>
  </div>
);

export const BlockTitle = ({ frame, at, out, no, title, top = 190 }) => {
  if (frame < at || frame > out + 10) return null;
  const a = inOut(frame, at, out);
  const rise = spr(frame, at + 2, { damping: 15, stiffness: 190 });
  return (
    <div style={{ position: 'absolute', left: COL, top, opacity: a.opacity, transform: `translateX(${a.x}px)` }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          height: 46,
          padding: '0 20px',
          borderRadius: 23,
          background: '#fff',
          color: C.pink,
          font: `800 26px/1 ${DISPLAY}`,
          letterSpacing: 1,
          transform: `scale(${0.4 + 0.6 * spr(frame, at, { damping: 10, stiffness: 240 })})`,
          transformOrigin: '0 50%',
          boxShadow: '0 8px 22px rgba(90,0,60,.25)',
        }}
      >
        {no}
      </div>
      <div style={{ overflow: 'hidden', marginTop: 12, padding: '4px 0 10px' }}>
        <div style={{ font: `800 78px/1.08 ${DISPLAY}`, color: '#fff', letterSpacing: -2, whiteSpace: 'nowrap', transform: `translateY(${(1 - rise) * 105}%)`, textShadow: '0 6px 26px rgba(90,0,60,.28)' }}>{title}</div>
      </div>
    </div>
  );
};

export const Caption = ({ frame, at, out, lines, top = 660 }) => {
  if (frame < at || frame > out + 10) return null;
  const b = ramp(frame, out, out + 7, 0, 1, E.in);
  return (
    <div style={{ position: 'absolute', left: COL, top, width: 620, opacity: 1 - b, transform: `translateX(${-b * 50}px)` }}>
      {lines.map((line, i) => {
        const p = spr(frame, at + i * 5, { damping: 16, stiffness: 170 });
        return (
          <div key={i} style={{ font: `${i === 0 ? 800 : 600} 40px/1.3 ${DISPLAY}`, color: '#fff', letterSpacing: -0.8, opacity: Math.min(1, p * 1.5) * (i === 0 ? 1 : 0.94), transform: `translateY(${(1 - p) * 26}px)` }}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

// The complaint from the chat comes back beside the feature that answers it, and gets a heart when it is solved.
export const Callback = ({ frame, at, out, id, heartAt, top = 392, size = 29, maxW = 500 }) => {
  if (frame < at || frame > out + 10) return null;
  const m = msg(id);
  const p = spr(frame, at, { damping: 13, stiffness: 150 });
  const b = ramp(frame, out, out + 8, 0, 1, E.in);
  const own = m.who === 'me';
  return (
    <div
      style={{
        position: 'absolute',
        left: COL - 4,
        top,
        opacity: Math.min(1, p * 1.8) * (1 - b),
        transform: `translate(${(1 - p) * -160 - b * 70}px, ${(1 - p) * 30}px) rotate(${lerp(-7, m.big.rot * 0.9, p)}deg) scale(${0.7 + 0.3 * p})`,
        transformOrigin: '0% 50%',
      }}
    >
      <BigBubble who={m.who} text={m.text} size={size} maxW={maxW} frame={frame} onPink label={own ? 'Bạn' : undefined} hearts={heartAt != null && frame >= heartAt ? 1 : 0} heartAt={heartAt} />
    </div>
  );
};

// A real part of the screen lifts out of the phone, larger, then goes back.
export const Lift = ({ frame, from, to, cam, shot, rect, scale = 2.7, cx, cy, rot = -1.6 }) => {
  if (frame < from || frame > to + 9) return null;
  const a = spr(frame, from, { damping: 13, stiffness: 160 });
  const b = ramp(frame, to, to + 9, 0, 1, E.inOut);
  const p = a * (1 - b);
  const home = toScreen(cam, rect.x + rect.w / 2, rect.y + rect.h / 2);
  const x = lerp(home.x, cx, p);
  const y = lerp(home.y, cy, p);
  const s = lerp(cam.k, scale, p);
  return (
    <div style={{ position: 'absolute', left: x - (rect.w * s) / 2, top: y - (rect.h * s) / 2, transform: `rotate(${rot * p}deg)`, borderRadius: rect.r * s, boxShadow: `0 ${34 * p}px ${70 * p}px rgba(70,0,55,${0.42 * p}), 0 0 0 ${5 * p}px rgba(255,255,255,${0.95 * p})`, opacity: Math.min(1, a * 3) * (b < 1 ? 1 : 0) }}>
      <Crop name={shot} rect={rect} scale={s} />
    </div>
  );
};

// little white tag (a date, a step) that pops in over the scene
export const Tag = ({ frame, at, out, x, y, children, size = 30, anchor = 'center', rot = 0 }) => {
  if (frame < at || frame > out + 8) return null;
  const p = spr(frame, at, { damping: 11, stiffness: 230 });
  const b = ramp(frame, out, out + 7, 0, 1, E.in);
  const shift = anchor === 'center' ? '-50%' : '0%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${shift}, 0) rotate(${rot}deg) scale(${(0.5 + 0.5 * p) * (1 - 0.3 * b)})`,
        transformOrigin: anchor === 'center' ? '50% 50%' : '0% 50%',
        opacity: Math.min(1, p * 2) * (1 - b),
        background: '#fff',
        color: C.ink,
        borderRadius: size,
        padding: `${size * 0.36}px ${size * 0.8}px`,
        font: `700 ${size}px/1.2 ${UI}`,
        letterSpacing: -0.3,
        whiteSpace: 'nowrap',
        boxShadow: '0 14px 34px rgba(70,0,55,.34)',
      }}
    >
      {children}
    </div>
  );
};
