import React from 'react';
import { Img, staticFile } from 'remotion';
import { UI, DISPLAY } from '../fonts';
import { C, PHONE } from '../lib/theme';
import { E, graphemes, ramp, spr } from '../lib/anim';
import { GROUP_NAME, MESSAGES, PEOPLE, T, COPY } from '../timeline.mjs';
import { HomeBar, StatusBar } from './Phone';
import { TapDot } from './Tap';

// A generic group chat (not a copy of any real messaging app): neutral greys, own bubbles in charcoal.
const BUBBLE = { friend: '#F0EFF5', own: C.own };

export const Dots = ({ frame, size = 7, color = '#9A98AA' }) => (
  <div style={{ display: 'flex', gap: size * 0.62, alignItems: 'center', height: size * 2.6 }}>
    {[0, 1, 2].map((i) => {
      const t = ((frame + 30 - i * 4) % 24) / 24;
      const up = Math.max(0, Math.sin(t * Math.PI * 2)) * size * 0.55;
      return <div key={i} style={{ width: size, height: size, borderRadius: size, background: color, transform: `translateY(${-up}px)`, opacity: 0.55 + (up / size) * 0.8 }} />;
    })}
  </div>
);

const Avatar = ({ who, size = 28 }) => (
  <Img src={staticFile(PEOPLE[who].avatar)} style={{ width: size, height: size, borderRadius: size, flex: 'none', display: 'block' }} />
);

// Rows grow from 0 to their natural height, so older messages slide up smoothly.
const Row = ({ p, children, style }) => (
  <div style={{ display: 'grid', gridTemplateRows: `${p}fr`, flex: 'none' }}>
    <div style={{ minHeight: 0, overflow: p < 1 ? 'hidden' : 'visible', ...style }}>{children}</div>
  </div>
);

export const MomoCard = ({ scale = 1, tapAt, frame }) => (
  <div
    style={{
      width: 236 * scale,
      borderRadius: 16 * scale,
      overflow: 'hidden',
      background: '#fff',
      boxShadow: `0 ${2 * scale}px ${8 * scale}px rgba(236,47,149,.22), 0 0 0 ${1 * scale}px #F6C4E0`,
      position: 'relative',
    }}
  >
    <div
      style={{
        height: 86 * scale,
        background: `linear-gradient(120deg, #F34AA5 0%, ${C.pink} 45%, ${C.pinkDeep} 100%)`,
        display: 'flex',
        alignItems: 'center',
        gap: 11 * scale,
        padding: `0 ${14 * scale}px`,
      }}
    >
      <Img src={staticFile('brand/momo-logo-clean.png')} style={{ width: 46 * scale, height: 46 * scale, borderRadius: 11 * scale, boxShadow: '0 2px 8px rgba(90,0,60,.35)' }} />
      <div style={{ color: '#fff' }}>
        <div style={{ font: `800 ${19 * scale}px/1.15 ${DISPLAY}`, letterSpacing: -0.2 }}>Quỹ MoMo</div>
        <div style={{ font: `500 ${12 * scale}px/1.3 ${UI}`, opacity: 0.92, marginTop: 2 * scale }}>{COPY.tagline}</div>
      </div>
    </div>
    <div style={{ padding: `${9 * scale}px ${14 * scale}px ${10 * scale}px`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ font: `600 ${13.5 * scale}px/1.2 ${UI}`, color: C.pink }}>Mở Quỹ trong MoMo</span>
      <span style={{ font: `600 ${17 * scale}px/1 ${UI}`, color: C.pink }}>›</span>
    </div>
    {tapAt != null && <TapDot frame={frame} at={tapAt} x={150 * scale} y={62 * scale} dark />}
  </div>
);

const Message = ({ m, frame, first, last }) => {
  const own = m.who === 'me';
  const pop = spr(frame, m.at, { damping: 14, stiffness: 220 });
  const reacts = (m.reacts || []).filter((rf) => frame >= rf).length;
  const lastReact = reacts ? m.reacts[reacts - 1] : 0;
  return (
    <div style={{ display: 'flex', justifyContent: own ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 7, padding: '0 12px', marginTop: first ? 10 : 3, marginBottom: m.reacts ? 12 : 0 }}>
      {!own && <div style={{ width: 28, flex: 'none' }}>{last && <Avatar who={m.who} />}</div>}
      <div style={{ maxWidth: 262, display: 'flex', flexDirection: 'column', alignItems: own ? 'flex-end' : 'flex-start' }}>
        {!own && first && <div style={{ font: `500 11.5px/1 ${UI}`, color: '#8D8B9C', margin: '0 0 4px 12px' }}>{PEOPLE[m.who].name}</div>}
        <div style={{ position: 'relative', transform: `scale(${0.55 + 0.45 * pop})`, transformOrigin: own ? '100% 100%' : '0% 100%', opacity: Math.min(1, pop * 2) }}>
          {m.kind === 'card' ? (
            <MomoCard frame={frame} tapAt={T.tapCard} />
          ) : (
            <div
              style={{
                background: own ? BUBBLE.own : BUBBLE.friend,
                color: own ? '#fff' : C.ink,
                borderRadius: 19,
                padding: '8px 13px 9px',
                font: `400 15.5px/1.32 ${UI}`,
                letterSpacing: -0.1,
              }}
            >
              {m.text}
            </div>
          )}
          {reacts > 0 && (
            <div
              style={{
                position: 'absolute',
                right: 6,
                bottom: -13,
                background: '#fff',
                borderRadius: 12,
                padding: '2px 7px 2px 5px',
                font: `600 11.5px/16px ${UI}`,
                color: '#55546A',
                boxShadow: '0 1px 4px rgba(0,0,0,.18)',
                transform: `scale(${0.6 + 0.4 * spr(frame, lastReact, { damping: 9, stiffness: 260 })})`,
                whiteSpace: 'nowrap',
              }}
            >
              ❤️ {reacts}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TypingRow = ({ who, frame }) => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 7, padding: '0 12px', marginTop: 10 }}>
    <Avatar who={who} />
    <div style={{ background: BUBBLE.friend, borderRadius: 19, padding: '9px 14px' }}>
      <Dots frame={frame} />
    </div>
  </div>
);

// what "me" has typed so far (null when the input is empty)
export const typedText = (frame) => {
  for (const m of MESSAGES) {
    if (m.who !== 'me' || !m.type) continue;
    if (frame >= m.type[0] && frame < m.at - 1) {
      const g = graphemes(m.text);
      const n = Math.ceil(ramp(frame, m.type[0], m.type[1], 0, g.length, E.linear));
      return { text: g.slice(0, n).join(''), full: n >= g.length, id: m.id };
    }
  }
  return null;
};

const Icon = ({ d, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.own} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export const ChatScreen = ({ frame }) => {
  const late = frame >= T.endChat - 20;
  const typed = typedText(frame);
  const rows = [];
  MESSAGES.forEach((m, i) => {
    const start = m.typing ?? m.at;
    if (frame < start) return;
    if (m.kind === 'divider') {
      const p = m.at < 0 ? 1 : ramp(frame, m.at, m.at + 8);
      rows.push(
        <Row key={m.id} p={p}>
          <div style={{ textAlign: 'center', font: `500 11.5px/1 ${UI}`, color: '#9A98AA', padding: '16px 0 6px', opacity: p }}>{m.text}</div>
        </Row>,
      );
      return;
    }
    if (frame < m.at) {
      rows.push(
        <Row key={m.id} p={ramp(frame, start, start + 6)}>
          <TypingRow who={m.who} frame={frame} />
        </Row>,
      );
      return;
    }
    const prev = MESSAGES[i - 1];
    const next = MESSAGES[i + 1];
    const first = !prev || prev.who !== m.who || prev.kind === 'divider';
    const last = !next || next.who !== m.who || frame < (next.typing ?? next.at) || next.kind === 'divider';
    const from = m.typing != null ? 0.55 : 0; // a typing row was already there
    rows.push(
      <Row key={m.id} p={m.at < 0 ? 1 : ramp(frame, m.at, m.at + 7, from, 1)}>
        <Message m={m} frame={frame} first={first} last={last} />
      </Row>,
    );
  });

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: UI }}>
      <StatusBar time={late ? '08:30' : '21:08'} />
      {/* header */}
      <div style={{ position: 'absolute', left: 0, top: 54, width: PHONE.w, height: 60, borderBottom: '1px solid #EEEDF3', display: 'flex', alignItems: 'center', padding: '0 14px 0 10px', boxSizing: 'border-box', gap: 9 }}>
        <Icon d="M15 5l-7 7 7 7" size={24} />
        <div style={{ width: 40, height: 40, borderRadius: 20, background: 'linear-gradient(140deg,#FFF3C4,#FFD9A0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 21, flex: 'none' }}>💸</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ font: `600 15.5px/1.2 ${UI}`, color: C.ink, whiteSpace: 'nowrap', letterSpacing: -0.2 }}>{GROUP_NAME}</div>
          <div style={{ font: `400 12px/1.3 ${UI}`, color: '#8D8B9C', marginTop: 2 }}>4 thành viên</div>
        </div>
        <Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" size={21} />
        <Icon d="M4 7h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z M16 10.5l5-3v9l-5-3z" size={23} />
      </div>
      {/* thread */}
      <div style={{ position: 'absolute', left: 0, top: 115, width: PHONE.w, height: 852 - 115 - 82, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 8, boxSizing: 'border-box' }}>
        {rows}
      </div>
      {/* input */}
      <div style={{ position: 'absolute', left: 0, bottom: 26, width: PHONE.w, height: 56, display: 'flex', alignItems: 'center', gap: 8, padding: '0 12px', boxSizing: 'border-box', borderTop: '1px solid #F3F2F7' }}>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: '#F0EFF5', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `400 24px/1 ${UI}`, color: '#6F6D80', flex: 'none' }}>+</div>
        <div style={{ flex: 1, minWidth: 0, height: 38, borderRadius: 19, background: '#F0EFF5', padding: '0 14px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
          {typed ? (
            <span style={{ minWidth: '100%', whiteSpace: 'nowrap', font: `400 15.5px/1 ${UI}`, color: C.ink, letterSpacing: -0.1 }}>
              {typed.text}
              <span style={{ display: 'inline-block', width: 2, height: 18, background: C.own, verticalAlign: -3, marginLeft: 1, opacity: frame % 16 < 10 ? 1 : 0.15 }} />
            </span>
          ) : (
            <span style={{ minWidth: '100%', font: `400 15.5px/1 ${UI}`, color: '#A3A1B2' }}>Nhắn tin…</span>
          )}
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 18, background: typed ? C.own : '#E4E3EC', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </div>
      </div>
      <HomeBar />
    </div>
  );
};
