import React from 'react';
import { AbsoluteFill } from 'remotion';
import { H, PX, W } from '../lib/theme';
import { E, pulse, ramp, rand } from '../lib/anim';
import { BEAT, BAR, END, T } from '../timeline.mjs';

// Grey-lilac while the friends complain, MoMo pink from the drop on, a lighter warm tone for the happy ending.
export const Background = ({ frame }) => {
  const inProduct = frame >= T.drop && frame < T.endChat;
  const pink = frame < T.drop ? 0 : frame < END.appOut ? 1 : frame < T.outro - 10 ? 1 - ramp(frame, END.appOut, T.endChat + 4, 0, 1, E.inOut) : ramp(frame, T.outro - 10, T.outro + 2, 0, 1, E.inOut);
  const warm = ramp(frame, END.appOut, T.endChat + 4);
  const dark = ramp(frame, T.tapCard, T.drop - 2, 0, 1, E.in) * (frame < T.drop ? 1 : 0);

  // light that breathes with the beat
  const sinceDrop = frame - T.drop;
  const onBeat = inProduct ? Math.exp(-((sinceDrop % BEAT) / 4.5)) : 0;
  const onBar = inProduct ? Math.exp(-((sinceDrop % BAR) / 9)) : 0;
  const burst = pulse(frame, T.drop, 2, 44) + 0.8 * pulse(frame, T.outro, 2, 40);
  const cx = frame >= T.outro - 10 ? W / 2 : frame >= T.drop ? PX : W / 2;

  const drift = (i, amp) => ({
    x: Math.sin(frame / (90 + i * 23) + i * 1.7) * amp,
    y: Math.cos(frame / (110 + i * 17) + i * 0.9) * amp * 0.7,
  });
  const blobs = [
    { x: 260, y: 220, r: 520, chat: 'rgba(168,156,224,.36)', pink: 'rgba(255,150,210,.42)' },
    { x: 1640, y: 240, r: 460, chat: 'rgba(140,170,226,.26)', pink: 'rgba(255,205,120,.20)' },
    { x: 1500, y: 930, r: 560, chat: 'rgba(196,160,214,.30)', pink: 'rgba(120,0,90,.50)' },
    { x: 330, y: 960, r: 480, chat: 'rgba(150,150,205,.24)', pink: 'rgba(255,110,190,.34)' },
  ];

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#E9E6F2' }}>
      <AbsoluteFill style={{ background: 'linear-gradient(155deg, #F4F2FA 0%, #E6E2F1 52%, #D7D2E7 100%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(155deg, #FFF8F3 0%, #FCEAF1 55%, #F6D9E8 100%)', opacity: warm }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(120% 130% at ${(cx / W) * 100}% 42%, #FF62B4 0%, #EC2F95 34%, #BD1277 70%, #87095A 100%)`,
          opacity: pink,
        }}
      />
      {/* soft colour fields */}
      {blobs.map((b, i) => {
        const d = drift(i, 46);
        const s = 1 + 0.05 * onBar;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: b.x - b.r + d.x, top: b.y - b.r + d.y, width: b.r * 2, height: b.r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${b.chat} 0%, transparent 68%)`, opacity: 1 - pink }} />
            <div style={{ position: 'absolute', left: b.x - b.r + d.x, top: b.y - b.r + d.y, width: b.r * 2, height: b.r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${b.pink} 0%, transparent 68%)`, opacity: pink, transform: `scale(${s})` }} />
          </React.Fragment>
        );
      })}
      {/* rays at the drop and at the end card */}
      {burst > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: cx - 1500,
            top: H / 2 - 1500,
            width: 3000,
            height: 3000,
            background: 'repeating-conic-gradient(from 0deg, rgba(255,255,255,.55) 0deg 3deg, transparent 3deg 15deg)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 9%, #000 22%, transparent 62%)',
            maskImage: 'radial-gradient(circle, transparent 9%, #000 22%, transparent 62%)',
            transform: `rotate(${frame * 0.5}deg) scale(${0.8 + 0.5 * (1 - burst)})`,
            opacity: burst * 0.5,
          }}
        />
      )}
      {/* glow behind the phone */}
      <div
        style={{
          position: 'absolute',
          left: cx - 760,
          top: H / 2 - 760,
          width: 1520,
          height: 1520,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,.55) 0%, rgba(255,255,255,.16) 34%, transparent 64%)',
          opacity: pink * (0.3 + 0.22 * onBeat + 0.25 * onBar) + (1 - pink) * 0.55,
          transform: `scale(${1 + 0.06 * onBeat})`,
        }}
      />
      {/* dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${pink > 0.5 ? 'rgba(255,255,255,.20)' : 'rgba(110,100,160,.15)'} 1.6px, transparent 2.3px)`,
          backgroundSize: '42px 42px',
          backgroundPosition: `${(frame * 0.18) % 42}px ${(frame * 0.12) % 42}px`,
          WebkitMaskImage: 'radial-gradient(ellipse at center, transparent 30%, #000 100%)',
          maskImage: 'radial-gradient(ellipse at center, transparent 30%, #000 100%)',
        }}
      />
      {/* slow sparkles in the pink part */}
      {pink > 0.02 &&
        Array.from({ length: 16 }).map((_, i) => {
          const life = 150 + rand(i) * 120;
          const t = ((frame + rand(i + 40) * life) % life) / life;
          const x = rand(i + 7) * W;
          const y = H + 40 - t * (H + 160);
          const size = 5 + rand(i + 13) * 10;
          return <div key={i} style={{ position: 'absolute', left: x + Math.sin(t * 6 + i) * 22, top: y, width: size, height: size, borderRadius: size, background: '#fff', opacity: pink * (0.12 + 0.3 * Math.sin(t * Math.PI)) }} />;
        })}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 52%, rgba(40,0,45,.30) 100%)', opacity: pink * 0.9 + (1 - pink) * 0.25 }} />
      {/* the room goes dim just before the drop */}
      <AbsoluteFill style={{ background: '#17091F', opacity: dark * 0.5 }} />
    </AbsoluteFill>
  );
};

// White flash on the cut into the product, softer ones at later section changes.
export const Flash = ({ frame }) => {
  const a =
    pulse(frame, T.drop, 1, 12) * 0.95 +
    pulse(frame, T.outro, 1, 12) * 0.55 +
    [T.start, T.auto, T.protect, T.result].reduce((sum, t) => sum + pulse(frame, t, 1, 8), 0) * 0.2;
  if (a < 0.005) return null;
  return <AbsoluteFill style={{ background: '#fff', opacity: a, pointerEvents: 'none' }} />;
};

export const Confetti = ({ frame, at, x, y, count = 70, power = 1, life = 64 }) => {
  const t = frame - at;
  if (t < 0 || t > life) return null;
  const colors = ['#FFFFFF', '#FFE56B', '#7FE3FF', '#FF8FCB', '#8CF2B0', '#FFB36B'];
  const drag = 0.94;
  const travel = (1 - Math.pow(drag, t)) / (1 - drag);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, pointerEvents: 'none' }}>
      {Array.from({ length: count }).map((_, i) => {
        const ang = -Math.PI / 2 + (rand(i * 3 + at) - 0.5) * Math.PI * 1.5;
        const sp = (11 + rand(i * 5 + 1) * 24) * power;
        const px = Math.cos(ang) * sp * travel;
        const py = Math.sin(ang) * sp * travel + 0.42 * t * t;
        const w = 9 + rand(i + 21) * 12;
        const h = 6 + rand(i + 31) * 8;
        const fade = 1 - ramp(t, life - 20, life, 0, 1, E.in);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px - w / 2,
              top: py - h / 2,
              width: w,
              height: h,
              borderRadius: i % 4 === 0 ? h : 2,
              background: colors[i % colors.length],
              transform: `rotate(${rand(i + 9) * 360 + t * (rand(i + 2) * 30 - 15)}deg) scaleY(${0.35 + 0.65 * Math.abs(Math.cos(t / 3 + i))})`,
              opacity: fade,
            }}
          />
        );
      })}
    </div>
  );
};
