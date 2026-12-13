import React from 'react';
import { PHONE } from '../lib/theme';

const BEZEL = 11;

// A generic phone body. Children are laid out in a 393 × 852 CSS px screen.
export const Phone = ({ children, tilt, shadow = 1 }) => {
  const t = tilt || { ry: 0, rx: 0, rz: 0 };
  const flat = Math.abs(t.ry) < 0.05 && Math.abs(t.rx) < 0.05 && Math.abs(t.rz || 0) < 0.05;
  const outer = { position: 'absolute', inset: -BEZEL, borderRadius: PHONE.r + BEZEL };
  // The tilted layer is given generous room on every side, otherwise the browser cuts the shadow off in a hard line.
  const PAD = 320;
  return (
    <div style={{ width: PHONE.w, height: PHONE.h, position: 'relative' }}>
      <div
        style={{
          position: 'absolute',
          left: -PAD,
          top: -PAD,
          width: PHONE.w + PAD * 2,
          height: PHONE.h + PAD * 2,
          transformOrigin: '50% 50%',
          // no 3D layer when the phone faces the camera: keeps close-ups pin sharp
          transform: flat ? undefined : `perspective(2600px) rotateY(${t.ry}deg) rotateX(${t.rx}deg) rotateZ(${t.rz || 0}deg)`,
        }}
      >
        <div style={{ position: 'absolute', left: PAD, top: PAD, width: PHONE.w, height: PHONE.h }}>
          {/* soft shadow under the device */}
          <div
            style={{
              ...outer,
              boxShadow: `0 60px 110px -18px rgba(48, 8, 60, ${0.42 * shadow}), 0 26px 46px -22px rgba(20, 0, 30, ${0.5 * shadow})`,
            }}
          />
          {/* side buttons */}
          {[
            { left: -BEZEL - 3, top: 150, h: 30 },
            { left: -BEZEL - 3, top: 208, h: 58 },
            { left: -BEZEL - 3, top: 280, h: 58 },
            { left: PHONE.w + BEZEL, top: 236, h: 92 },
          ].map((b, i) => (
            <div key={i} style={{ position: 'absolute', left: b.left, top: b.top, width: 3, height: b.h, borderRadius: 2, background: '#2B2B33' }} />
          ))}
          {/* screen */}
          <div style={{ position: 'absolute', inset: 0, borderRadius: PHONE.r, overflow: 'hidden', background: '#fff' }}>{children}</div>
          {/* frame, drawn over the screen edge so no fringe shows */}
          <div
            style={{
              ...outer,
              border: `${BEZEL + 1}px solid #121217`,
              boxShadow: 'inset 0 0 0 1.5px #3B3B46, 0 0 0 1.5px #6A6A78, 0 0 0 3px #1B1B22',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
};

// iOS-like status bar, matched to the captured app screens (21:08, battery 71).
export const StatusBar = ({ time = '21:08', color = '#111' }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: PHONE.w, height: 54, zIndex: 5 }}>
    <div style={{ position: 'absolute', left: 46, top: 19, font: '600 17px/20px "Inter", sans-serif', letterSpacing: -0.2, color }}>{time}</div>
    <div style={{ position: 'absolute', left: (PHONE.w - 126) / 2, top: 11, width: 126, height: 37, borderRadius: 20, background: '#000' }} />
    <svg width="78" height="16" viewBox="0 0 78 16" style={{ position: 'absolute', right: 26, top: 21 }}>
      {/* signal */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 5} y={10 - i * 3} width="3.2" height={3 + i * 3} rx="1" fill={color} />
      ))}
      {/* wifi */}
      <path d="M26.5 5.2a9.6 9.6 0 0 1 13 0l-1.5 1.6a7.4 7.4 0 0 0-10 0z M29.4 8.2a5.4 5.4 0 0 1 7.2 0l-1.5 1.6a3.2 3.2 0 0 0-4.2 0z M33 13.4l-2-2.1a2.8 2.8 0 0 1 4 0z" fill={color} />
      {/* battery */}
      <rect x="47" y="1.5" width="27" height="13" rx="4" fill={color} />
      <rect x="75" y="5.5" width="2" height="5" rx="1" fill={color} opacity="0.5" />
      <text x="60.5" y="11.6" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="9.5" fill="#fff">
        71
      </text>
    </svg>
  </div>
);

export const HomeBar = ({ color = '#111' }) => (
  <div style={{ position: 'absolute', left: (PHONE.w - 134) / 2, bottom: 8, width: 134, height: 5, borderRadius: 3, background: color, zIndex: 5 }} />
);
