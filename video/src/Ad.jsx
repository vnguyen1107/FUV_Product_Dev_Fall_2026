import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from 'remotion';
import { DISPLAY, UI } from './fonts';
import { C, H, PHONE, PX, W, WIDE, WIDE_P, toScreen, worldTransform } from './lib/theme';
import { E, graphemes, lerp, ramp, spr, track } from './lib/anim';
import { AUTO, BEAT, COPY, END, MESSAGES, OUTRO, PROTECT, RESULT, REVEAL, START, T } from './timeline.mjs';
import { Background, Confetti, Flash } from './components/Background';
import { Phone } from './components/Phone';
import { ChatScreen } from './components/ChatScreen';
import { BigBubble } from './components/BigBubble';
import { AppStack, Crop, Ring, grow, rectOf, union } from './components/AppShot';
import { TapDot } from './components/Tap';
import { BlockTitle, Callback, Caption, COL, Lift, Tag, Wordmark } from './components/Hud';

// ------------------------------------------------------------------ camera
// Where the Quỹ MoMo card sits in the chat thread when it is tapped (phone px).
const CARD = { x: 160, y: 566 };
const close = (py, k = 2.25) => ({ px: PHONE.w / 2, py, k, sx: PX, sy: H / 2, ry: 0, rx: 0, rz: 0 });

// a small turn of the phone on the first beat of each chapter
const swing = (at) => [
  { at: at - 3, dur: 3, to: { ry: 9, k: PHONE.k * 1.05 }, ease: E.in },
  { at, dur: 20, to: { ry: WIDE_P.ry, k: PHONE.k, px: WIDE_P.px, py: WIDE_P.py }, ease: E.outBack },
];

const CAM = [
  { at: 0, to: { ...WIDE, k: 1.15 } },
  { at: 0, dur: REVEAL.pushToCard, to: { k: 1.24 }, ease: E.linear },
  { at: REVEAL.pushToCard, dur: 30, to: { px: 176, py: CARD.y, k: 2.0 } },
  { at: REVEAL.splash + 1, dur: 22, to: { ...WIDE, k: 1.36 } },
  { at: T.drop - 4, dur: 3, to: { k: 1.27, ry: 26, rx: 5 }, ease: E.in },
  { at: T.drop, dur: 30, to: WIDE_P, ease: E.outBack },
  // 01 Bắt đầu nhanh
  ...swing(START.title),
  { at: START.close, dur: 16, to: close(506) },
  { at: START.toAuto, dur: 14, to: close(472) },
  { at: START.wide, dur: 18, to: WIDE_P },
  // 02 Tự động góp
  ...swing(AUTO.title),
  { at: AUTO.close, dur: 16, to: close(612, 2.05) },
  { at: AUTO.planUp, dur: 14, to: close(538, 2.05) },
  { at: AUTO.noticeUp - 2, dur: 14, to: close(612, 2.05) },
  { at: AUTO.noticeDown + 1, dur: 14, to: close(404, 1.85) }, // stay close for the first automatic transfer
  // 03 Khoan đã nè!
  ...swing(PROTECT.title),
  { at: PROTECT.close, dur: 14, to: close(396, 2.0) },
  { at: PROTECT.khoan - 3, dur: 10, to: close(442, 2.12) },
  { at: PROTECT.toRaid, dur: 14, to: close(286, 2.2) },
  { at: PROTECT.out - 6, dur: 16, to: WIDE_P },
  ...swing(RESULT.title),
  // back to the chat
  { at: END.appOut, dur: 24, to: { ...WIDE, k: 1.2 } },
  { at: T.endChat + 12, dur: 150, to: { k: 1.27 }, ease: E.linear },
];

// ------------------------------------------------------------------ what the phone shows in the product part
const STEPS = [
  { at: T.drop, shot: 'home0' },
  { at: REVEAL.toCreate0, shot: 'create0', enter: 'push', dur: 8 },
  { at: REVEAL.selMot, shot: 'create0sel' },
  { at: REVEAL.toCreate1, shot: 'create1', enter: 'push', dur: 8 },
  { at: START.tapTet + 2, shot: 'create1tet', enter: 'fade', dur: 3 },
  { at: START.toAuto, shot: 'auto0', enter: 'push', dur: 10 },
  { at: AUTO.planUp, shot: 'plan', enter: 'sheet', under: 'detail0' },
  { at: AUTO.planDown, shot: 'detail0', enter: 'sheetDown', dur: 6 },
  { at: AUTO.noticeUp, shot: 'notice1', enter: 'sheet' },
  { at: AUTO.noticeDown, shot: 'detail1', enter: 'sheetDown', dur: 8 },
  { at: AUTO.cele, shot: 'cele1', enter: 'stamp', region: { x: 72, y: 294, w: 250, h: 212, r: 22 } },
  { at: T.protect - 3, shot: 'spend0', enter: 'fade', dur: 6 },
  { at: PROTECT.sheetUp, shot: 'pay0', enter: 'sheet' },
  ...PROTECT.keys.map((at, i) => ({ at, shot: `pay${i + 1}` })),
  { at: PROTECT.khoan, shot: 'khoan', enter: 'stamp', region: { x: 31.5, y: 186, w: 330, h: 470, r: 26 } },
  { at: PROTECT.khoanOut, shot: 'payBack', enter: 'fade', dur: 5 },
  { at: PROTECT.toRaid, shot: 'raid1', enter: 'push', dur: 10 },
  { at: T.result - 3, shot: 'detail1', enter: 'fade', dur: 6 },
  { at: RESULT.step2, shot: 'detail2', enter: 'fade', dur: 5 },
  { at: RESULT.step3, shot: 'detail3', enter: 'fade', dur: 5 },
  { at: RESULT.step3 + 6, shot: 'cele3', enter: 'stamp', region: { x: 72, y: 288, w: 250, h: 204, r: 22 } },
];

const mid = (shot, key) => {
  const r = rectOf(shot, key);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
};
const TAPS = [
  { at: REVEAL.tapCreate, ...mid('home0', 'create') },
  { at: REVEAL.tapMot, x: 150, y: 326 },
  { at: REVEAL.tapNext, ...mid('create0sel', 'next') },
  { at: START.tapTet, ...mid('create1', 'tet') },
  { at: AUTO.tapCta, ...mid('auto0', 'cta') },
  { at: AUTO.tapOk, ...mid('notice1', 'ok') },
  { at: PROTECT.tapOut, ...mid('spend0', 'out') },
  { at: PROTECT.tapCta, ...mid('pay0', 'cta') },
  { at: PROTECT.tapStay, ...mid('khoan', 'stay') },
];
const RINGS = [
  { rect: rectOf('create1', 'tet'), from: START.close + 12, to: START.tapTet + 3, pad: 3 },
  { rect: grow(rectOf('create1tet', 'note'), 3), from: START.ringNote, to: START.toAuto - 1 },
  { rect: rectOf('plan', 'lines'), from: AUTO.ringPlan, to: AUTO.planDown - 1, pad: 4 },
  { rect: union(rectOf('notice1', 'when'), rectOf('notice1', 'list'), 16), from: AUTO.ringWhen, to: AUTO.ringSkip - 3, pad: 4 },
  { rect: rectOf('notice1', 'skip'), from: AUTO.ringSkip, to: AUTO.tapOk - 5, pad: 4 },
  { rect: rectOf('khoan', 'stay'), from: PROTECT.ringStay, to: PROTECT.tapStay - 3, pad: 4 },
  { rect: rectOf('raid1', 'delay'), from: PROTECT.ringDelay, to: PROTECT.ringTip - 3, pad: 4 },
  { rect: rectOf('raid1', 'tip'), from: PROTECT.ringTip, to: PROTECT.out - 2, pad: 4 },
];

const Splash = ({ frame }) => {
  const t = ramp(frame, REVEAL.splash, REVEAL.splash + 20, 0, 1, E.inOut);
  const logo = spr(frame, REVEAL.splash + 7, { damping: 12, stiffness: 170 });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        clipPath: `circle(${t * 1060}px at ${CARD.x}px ${CARD.y}px)`,
        background: `linear-gradient(160deg, #F857AE 0%, ${C.pink} 48%, ${C.pinkDeep} 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Img src={staticFile('brand/momo-logo-clean.png')} style={{ width: 108, height: 108, borderRadius: 27, transform: `scale(${0.5 + 0.5 * logo})`, opacity: Math.min(1, logo * 1.5), boxShadow: '0 12px 30px rgba(90,0,60,.4)' }} />
    </div>
  );
};

const PhoneContent = ({ frame }) => {
  const inApp = frame >= T.drop && frame < T.endChat;
  const slide = frame >= END.appOut ? E.inOut(ramp(frame, END.appOut, T.endChat, 0, 1, E.linear)) : 0;
  return (
    <>
      {(frame < T.drop || frame >= END.appOut) && <ChatScreen frame={frame} />}
      {frame >= REVEAL.splash && frame < T.drop && <Splash frame={frame} />}
      {inApp && (
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${slide * (PHONE.h + 30)}px)`, boxShadow: '0 -10px 40px rgba(0,0,0,.25)' }}>
          <AppStack frame={frame} steps={STEPS} />
          {RINGS.map((r, i) => (
            <Ring key={i} frame={frame} {...r} />
          ))}
          {TAPS.map((t, i) => (
            <TapDot key={i} frame={frame} at={t.at} x={t.x} y={t.y} />
          ))}
        </div>
      )}
    </>
  );
};

// ------------------------------------------------------------------ big chat bubbles beside the phone
const typedSoFar = (m, frame) => {
  const g = graphemes(m.text);
  const n = Math.ceil(ramp(frame, m.type[0], m.type[1], 0, g.length, E.linear));
  return g.slice(0, n).join('');
};

const WorldBubble = ({ m, frame, fade }) => {
  const own = m.who === 'me';
  const start = own ? m.type[0] : m.typing ?? m.at;
  if (frame < start) return null;
  const p = spr(frame, start, { damping: 14, stiffness: 130 });
  const landed = frame >= m.at;
  const bump = landed ? Math.sin(Math.min(1, (frame - m.at) / 9) * Math.PI) : 0;
  const seed = m.big.y * 0.37 + m.big.x * 0.11;
  const fy = Math.sin((frame + seed * 9) / 36) * 5;
  const fx = Math.cos((frame + seed * 5) / 47) * 3;
  const aged = 1 - 0.14 * ramp(frame, m.at + 70, m.at + 120, 0, 1, E.inOut);
  const reacts = (m.reacts || []).filter((rf) => frame >= rf).length;
  const pos = own ? { right: W - m.big.x } : { left: m.big.x };
  return (
    <div
      style={{
        position: 'absolute',
        top: m.big.y,
        ...pos,
        opacity: Math.min(1, p * 2) * fade * (landed ? aged : 0.96),
        transform: `translate(${(1 - p) * (own ? -110 : 110) + fx}px, ${(1 - p) * (760 - m.big.y) * 0.3 + fy}px) rotate(${m.big.rot}deg) scale(${(0.35 + 0.65 * p) * (1 + 0.07 * bump)})`,
        transformOrigin: own ? '0% 50%' : '100% 50%',
      }}
    >
      <BigBubble
        who={m.who}
        frame={frame}
        text={own && !landed ? typedSoFar(m, frame) : m.text}
        mode={landed ? 'text' : own ? 'draft' : 'dots'}
        maxW={own ? 560 : 468}
        hearts={reacts}
        heartAt={reacts ? m.reacts[reacts - 1] : 0}
      />
    </div>
  );
};

const ChatBubbles = ({ frame }) => {
  const first = frame < T.drop;
  if (!first && frame < T.endChat - 8) return null;
  const fade = first ? 1 - ramp(frame, REVEAL.pushToCard + 8, REVEAL.pushToCard + 24, 0, 1, E.in) : 1 - ramp(frame, END.out, END.out + 10, 0, 1, E.in);
  if (fade <= 0) return null;
  return (
    <>
      {MESSAGES.filter((m) => m.big && m.at < T.drop === first).map((m) => (
        <WorldBubble key={m.id} m={m} frame={frame} fade={fade} />
      ))}
    </>
  );
};

// ------------------------------------------------------------------ copy and call-outs beside the phone (product part)
const RevealWord = ({ frame }) => {
  if (frame < T.drop || frame > END.appOut + 8) return null;
  const slam = spr(frame, T.drop + 2, { damping: 12, stiffness: 190 });
  const dock = ramp(frame, START.title - 12, START.title + 4, 0, 1, E.inOut);
  const leave = ramp(frame, END.appOut - 6, END.appOut + 4, 0, 1, E.in);
  const size = lerp(0.94, 0.36, dock) * (1.5 - 0.5 * slam);
  const tag = spr(frame, T.drop + 14, { damping: 15, stiffness: 160 }) * (1 - ramp(frame, START.title - 14, START.title - 6));
  return (
    <div style={{ position: 'absolute', left: COL, top: lerp(378, 62, dock), opacity: Math.min(1, slam * 2) * (1 - leave), transform: `translateX(${-leave * 50}px)` }}>
      <Wordmark size={size} />
      {tag > 0.01 && (
        <div style={{ font: `700 50px/1.2 ${DISPLAY}`, color: '#fff', letterSpacing: -0.8, marginTop: 30, opacity: tag, transform: `translateY(${(1 - tag) * 24}px)` }}>{COPY.tagline}.</div>
      )}
    </div>
  );
};

const SIDE = 1768; // centre of the strip to the right of the zoomed-in phone
const GAUGE = { x: 1452, y: 338, scale: 2.3 };
const Gauge = ({ frame }) => {
  if (frame < RESULT.gauge || frame > RESULT.out + 10) return null;
  const rect = rectOf('track1', 'gauge');
  const inP = spr(frame, RESULT.gauge, { damping: 13, stiffness: 150 });
  const out = ramp(frame, RESULT.out, RESULT.out + 8, 0, 1, E.in);
  const stepAt = frame >= RESULT.step3 ? RESULT.step3 : frame >= RESULT.step2 ? RESULT.step2 : RESULT.gauge;
  const shot = frame >= RESULT.step3 + 2 ? 'track3' : frame >= RESULT.step2 + 2 ? 'track2' : 'track1';
  const bump = Math.sin(Math.min(1, (frame - stepAt) / 10) * Math.PI);
  const labels = ['Lần góp 1 · 05/11', 'Lần góp 2 · 05/12', 'Lần góp 3 · 05/01'];
  const idx = shot === 'track3' ? 2 : shot === 'track2' ? 1 : 0;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: GAUGE.x,
          top: GAUGE.y,
          opacity: Math.min(1, inP * 2) * (1 - out),
          transform: `translate(${(1 - inP) * 120 + out * 60}px, 0) rotate(${lerp(6, 2, inP)}deg) scale(${(0.7 + 0.3 * inP) * (1 + 0.08 * bump)})`,
          borderRadius: rect.r * GAUGE.scale,
          boxShadow: '0 30px 64px rgba(70,0,55,.4), 0 0 0 5px rgba(255,255,255,.95)',
        }}
      >
        <Crop name={shot} rect={rect} scale={GAUGE.scale} />
      </div>
      {labels.map((label, i) =>
        i === idx ? <Tag key={i} frame={frame} at={i === 0 ? RESULT.gauge + 4 : stepAt} out={i === 2 ? RESULT.out : [RESULT.step2, RESULT.step3][i] - 3} x={GAUGE.x + (rect.w * GAUGE.scale) / 2} y={GAUGE.y - 92} size={30}>{label}</Tag> : null,
      )}
    </>
  );
};

const ProductHud = ({ frame, cam }) => {
  if (frame < T.drop || frame > T.endChat + 6) return null;
  const suggest = rectOf('auto0', 'suggest');
  return (
    <>
      <RevealWord frame={frame} />

      {/* 01 Bắt đầu nhanh: "không biết bắt đầu từ đâu" */}
      <BlockTitle frame={frame} at={START.title} out={START.out} no={COPY.start.no} title={COPY.start.title} />
      <Callback frame={frame} at={START.bubble} out={START.out} id="b1" heartAt={START.heart} />
      <Caption frame={frame} at={START.close + 6} out={START.out} lines={COPY.start.caption} />
      <Lift frame={frame} from={START.lift} to={START.wide - 6} cam={cam} shot="auto0" rect={suggest} scale={2.72} cx={PX} cy={588} />

      {/* 02 Tự động góp: "lương mới về…" then "app tự trừ tiền hả" */}
      <BlockTitle frame={frame} at={AUTO.title} out={AUTO.out} no={COPY.auto.no} title={COPY.auto.title} />
      <Callback frame={frame} at={AUTO.bubble} out={AUTO.swapBubble - 6} id="p1" heartAt={AUTO.heart1} />
      <Callback frame={frame} at={AUTO.swapBubble} out={AUTO.out} id="p3" heartAt={AUTO.heart2} />
      <Caption frame={frame} at={AUTO.close + 6} out={AUTO.swapBubble - 6} lines={COPY.auto.caption1} />
      <Caption frame={frame} at={AUTO.swapBubble + 4} out={AUTO.out} lines={COPY.auto.caption2} />
      <Tag frame={frame} at={AUTO.dayFlip} out={AUTO.noticeDown} x={SIDE} y={150} size={28} rot={4}>⏰ Trước 1 ngày</Tag>
      <Confetti frame={frame} at={AUTO.cele + 3} x={toScreen(cam, 196, 400).x} y={toScreen(cam, 196, 400).y} count={60} power={0.9} life={40} />

      {/* 03 Khoan đã nè!: "để dành xong lại rút xài sạch" */}
      <BlockTitle frame={frame} at={PROTECT.title} out={PROTECT.out} no={COPY.protect.no} title={COPY.protect.title} />
      <Callback frame={frame} at={PROTECT.bubble} out={PROTECT.out} id="m1" heartAt={PROTECT.heart} />
      <Caption frame={frame} at={PROTECT.close + 6} out={PROTECT.swapCaption} lines={COPY.protect.caption1} />
      <Caption frame={frame} at={PROTECT.swapCaption + 8} out={PROTECT.out} lines={COPY.protect.caption2} />
      <Tag frame={frame} at={PROTECT.toRaid + 6} out={PROTECT.out} x={SIDE} y={150} size={27} rot={4}>🧧 Quỹ Tết 2027</Tag>

      {/* Result: "mấy tháng nữa Tết…" */}
      <BlockTitle frame={frame} at={RESULT.title} out={RESULT.out} no={COPY.result.no} title={COPY.result.title} />
      <Callback frame={frame} at={RESULT.bubble} out={RESULT.out} id="p2" heartAt={RESULT.heart} />
      <Caption frame={frame} at={RESULT.bubble + 14} out={RESULT.out} lines={COPY.result.caption} />
      <Gauge frame={frame} />
      <Confetti frame={frame} at={RESULT.step3 + 8} x={PX} y={430} count={90} power={1.15} life={70} />
    </>
  );
};

// ------------------------------------------------------------------ end card
const Outro = ({ frame }) => {
  if (frame < T.outro - 1) return null;
  const logo = spr(frame, OUTRO.logo + 1, { damping: 11, stiffness: 150 });
  const w1 = spr(frame, OUTRO.tagline, { damping: 11, stiffness: 200 });
  const w2 = spr(frame, OUTRO.tagline + BEAT, { damping: 11, stiffness: 200 });
  const mascot = spr(frame, OUTRO.mascot, { damping: 11, stiffness: 120 });
  const src = ramp(frame, OUTRO.sources, OUTRO.sources + 16);
  const word = (p) => ({ display: 'inline-block', transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.6) });
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 318, display: 'flex', justifyContent: 'center', transform: `scale(${0.55 + 0.45 * logo})`, opacity: Math.min(1, logo * 2) }}>
        <Wordmark size={1.28} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 566, textAlign: 'center', font: `800 88px/1.15 ${DISPLAY}`, color: '#fff', letterSpacing: -2, textShadow: '0 8px 30px rgba(90,0,60,.3)' }}>
        <span style={word(w1)}>Tiền nào</span>&nbsp;<span style={{ ...word(w2), color: C.yellow }}>việc nấy.</span>
      </div>
      <Img
        src={staticFile('brand/momo-pose-cheer.png')}
        style={{ position: 'absolute', right: 132, bottom: 138, height: 450, transform: `translateY(${(1 - mascot) * 760}px) rotate(${lerp(14, 4, mascot)}deg)`, filter: 'drop-shadow(0 26px 30px rgba(70,0,55,.35))' }}
      />
      <div style={{ position: 'absolute', left: 60, right: 60, bottom: 28, textAlign: 'center', font: `500 20.5px/1.55 ${UI}`, color: 'rgba(255,255,255,.86)', opacity: src, letterSpacing: 0.1 }}>
        <div>{COPY.sources}</div>
        <div style={{ opacity: 0.86 }}>{COPY.concept}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the whole film
export const Ad = ({ audio = true }) => {
  const frame = useCurrentFrame();
  const cam = track(frame, CAM);
  const inProduct = frame >= T.drop && frame < END.appOut;
  if (inProduct) cam.k *= 1 + 0.011 * Math.exp(-(((frame - T.drop) % BEAT) / 3.2)) * (PHONE.k / cam.k);
  const { z, tx, ty } = worldTransform(cam);
  const leave = ramp(frame, END.out, T.outro - 1, 0, 1, E.in);
  const showWorld = frame < T.outro;
  return (
    <AbsoluteFill style={{ background: '#000', fontFamily: UI }}>
      <Background frame={frame} />
      {showWorld && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`, opacity: 1 - leave }}>
          <ChatBubbles frame={frame} />
          <div style={{ position: 'absolute', left: W / 2 - (PHONE.w * PHONE.k) / 2, top: H / 2 - (PHONE.h * PHONE.k) / 2 + leave * 160, transform: `scale(${PHONE.k})`, transformOrigin: '0 0' }}>
            <Phone tilt={cam}>
              <PhoneContent frame={frame} />
            </Phone>
          </div>
        </div>
      )}
      <ProductHud frame={frame} cam={cam} />
      <Outro frame={frame} />
      <Flash frame={frame} />
      {audio && <Audio src={staticFile('audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
