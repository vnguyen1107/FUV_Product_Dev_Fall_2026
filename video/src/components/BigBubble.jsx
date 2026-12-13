import React from 'react';
import { Img, staticFile } from 'remotion';
import { UI } from '../fonts';
import { C } from '../lib/theme';
import { rand, spr } from '../lib/anim';
import { PEOPLE } from '../timeline.mjs';
import { Dots } from './ChatScreen';

// The large, readable copy of a chat message that sits beside the phone.
// mode: 'text' | 'dots' (friend is typing) | 'draft' (I am typing: outlined, with a caret)
export const BigBubble = ({ who, text, mode = 'text', size = 34, maxW = 520, frame = 0, onPink = false, label, hearts = 0, heartAt = 0, caret = true }) => {
  const own = who === 'me';
  const person = PEOPLE[who];
  const av = size * 2.5;
  const draft = mode === 'draft';
  const pad = `${size * 0.46}px ${size * 0.74}px ${size * 0.5}px`;
  const hp = hearts ? spr(frame, heartAt, { damping: 8, stiffness: 240 }) : 0;
  const bubble = (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          background: draft ? 'rgba(255,255,255,.62)' : own ? C.own : C.friend,
          color: draft ? '#4A4860' : own ? '#fff' : C.ink,
          border: draft ? `${Math.max(2, size * 0.07)}px dashed #B4AFCB` : 'none',
          borderRadius: size * 0.95,
          padding: pad,
          font: `500 ${size}px/1.3 ${UI}`,
          letterSpacing: -size * 0.012,
          maxWidth: maxW,
          boxSizing: 'border-box',
          boxShadow: draft ? 'none' : onPink ? '0 16px 36px rgba(90,0,60,.30)' : '0 12px 30px rgba(70,50,110,.16)',
          minHeight: size * 2.2,
          transform: hearts ? `scale(${1 + 0.05 * Math.sin(Math.min(1, hp) * Math.PI)})` : undefined,
        }}
      >
        {mode === 'dots' ? (
          <div style={{ padding: `${size * 0.12}px ${size * 0.1}px` }}>
            <Dots frame={frame} size={size * 0.34} color="#A19EB3" />
          </div>
        ) : (
          <>
            {text}
            {draft && caret && <span style={{ display: 'inline-block', width: Math.max(2, size * 0.08), height: size * 1.05, background: '#4A4860', verticalAlign: -size * 0.16, marginLeft: 2, opacity: frame % 16 < 10 ? 1 : 0.15 }} />}
          </>
        )}
      </div>
      {hearts > 0 && (
        <>
          <div
            style={{
              position: 'absolute',
              right: size * 0.5,
              bottom: -size * 0.62,
              background: '#fff',
              borderRadius: size,
              padding: `${size * 0.1}px ${size * 0.36}px ${size * 0.1}px ${size * 0.28}px`,
              font: `700 ${size * 0.72}px/1.35 ${UI}`,
              color: '#4A4860',
              boxShadow: '0 6px 18px rgba(60,0,50,.28)',
              transform: `scale(${hp})`,
              transformOrigin: '50% 50%',
              whiteSpace: 'nowrap',
            }}
          >
            ❤️{hearts > 1 ? ` ${hearts}` : ''}
          </div>
          {/* a few small hearts float up when the reaction lands */}
          {[0, 1, 2, 3, 4].map((i) => {
            const t = (frame - heartAt - i * 1.5) / 26;
            if (t <= 0 || t >= 1) return null;
            const dx = (rand(i * 7 + 3) - 0.5) * size * 4.4;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  right: size * 1.1,
                  bottom: -size * 0.4,
                  fontSize: size * (0.55 + rand(i + 11) * 0.5),
                  transform: `translate(${dx * t}px, ${-t * size * (3 + rand(i) * 2.2)}px) rotate(${(rand(i + 5) - 0.5) * 50}deg)`,
                  opacity: 1 - t * t,
                }}
              >
                ❤️
              </div>
            );
          })}
        </>
      )}
    </div>
  );
  const nameColor = onPink ? 'rgba(255,255,255,.92)' : '#716E86';
  if (own) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: label ? 'flex-start' : 'flex-end' }}>
        {label && <div style={{ font: `600 ${size * 0.62}px/1 ${UI}`, color: nameColor, margin: `0 0 ${size * 0.26}px ${size * 0.5}px` }}>{label}</div>}
        {bubble}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: size * 0.42 }}>
      <Img src={staticFile(person.avatar)} style={{ width: av, height: av, borderRadius: av, flex: 'none', boxShadow: onPink ? '0 10px 24px rgba(90,0,60,.3)' : '0 8px 20px rgba(70,50,110,.18)', marginTop: size * 0.5 }} />
      <div>
        <div style={{ font: `600 ${size * 0.62}px/1 ${UI}`, color: nameColor, margin: `0 0 ${size * 0.26}px ${size * 0.5}px` }}>{person.name}</div>
        {bubble}
      </div>
    </div>
  );
};
