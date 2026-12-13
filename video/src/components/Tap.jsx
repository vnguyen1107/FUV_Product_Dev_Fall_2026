import React from 'react';
import { E, ramp } from '../lib/anim';

// A fingertip marker with a ripple, in the coordinates of its parent (usually the phone screen).
export const TapDot = ({ frame, at, x, y, size = 46, dark = false }) => {
  if (frame < at - 9 || frame > at + 16) return null;
  const arrive = ramp(frame, at - 9, at - 2);
  const press = ramp(frame, at - 2, at + 1, 0, 1, E.linear) * (1 - ramp(frame, at + 1, at + 6));
  const leave = ramp(frame, at + 3, at + 8, 0, 1, E.in);
  const ring = ramp(frame, at, at + 14);
  const fill = dark ? 'rgba(40,20,50,.34)' : 'rgba(60,40,70,.30)';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, pointerEvents: 'none', zIndex: 20 }}>
      {frame >= at && (
        <div
          style={{
            position: 'absolute',
            left: -size / 2,
            top: -size / 2,
            width: size,
            height: size,
            borderRadius: size,
            border: '2.5px solid rgba(236,47,149,.95)',
            boxSizing: 'border-box',
            transform: `scale(${0.7 + ring * 1.9})`,
            opacity: (1 - ring) * 0.95,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
          borderRadius: size,
          background: fill,
          border: '2px solid rgba(255,255,255,.92)',
          boxSizing: 'border-box',
          boxShadow: '0 3px 10px rgba(0,0,0,.25)',
          transform: `translate(${(1 - arrive) * 16}px, ${(1 - arrive) * 22}px) scale(${1.25 - 0.25 * arrive - 0.2 * press})`,
          opacity: arrive * (1 - leave),
        }}
      />
    </div>
  );
};
