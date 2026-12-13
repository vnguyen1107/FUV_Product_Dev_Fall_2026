// Single source of truth for timing, used by the scenes (React) and by the audio script (via scripts/export-cues.mjs).
// Everything is in frames at 30 fps. The music grid is 120 BPM: 1 beat = 15 frames, 1 bar = 60 frames.
// To re-sync to another track, change BEAT/BAR here and re-render: every cut below is written in bars and beats.

export const FPS = 30;
export const BEAT = 15;
export const BAR = 60;
export const B = (bar, beat = 0) => Math.round(bar * BAR + beat * BEAT);

// Section starts
export const T = {
  chat: 0,
  build: B(4), //    240  music starts to build under the chat
  tapCard: B(7, 2), // 450  tap on the Quỹ MoMo card
  drop: B(8), //     480  the product appears
  start: B(9), //    540  01 Bắt đầu nhanh
  auto: B(12), //    720  02 Tự động góp
  protect: B(16), // 960  03 Khoan đã nè!
  result: B(20), // 1200  goal reached
  endChat: B(22), // 1320  back in the group chat
  outro: B(25), //  1500  logo, tagline, sources
  end: B(28), //    1680
};
export const DURATION = T.end;

// ---------------------------------------------------------------- the group chat
// Nicknames only (no real names). "me" is the point of view: bubbles on the right, no avatar.
export const PEOPLE = {
  meou: { name: 'Mèo Ú', avatar: 'avatars/meo-u.svg' },
  bong: { name: 'Bông', avatar: 'avatars/bong.svg' },
  bo: { name: 'Bơ', avatar: 'avatars/bo.svg' },
};
export const GROUP_NAME = 'Hội nghèo bền vững 💸';

const e = T.endChat;
// at: frame the message lands · type: [from, to] frames while "me" is typing · typing: frame a friend's dots appear
// big: where the large copy of the bubble sits next to the phone (x = left edge for friends, right edge for "me")
export const MESSAGES = [
  { id: 'o0', kind: 'divider', text: 'Thứ Hai 12:30', at: -999 },
  { id: 'o1', who: 'bo', text: 'nay lãnh lương r nha mấy đứa 🤑', at: -999 },
  { id: 'o2', who: 'me', text: 'bao t ly trà sữa đi 🧋', at: -999 },
  { id: 'o3', who: 'bo', text: 'mơ đi 😌', at: -999 },
  { id: 'o4', who: 'meou', text: 'trả nợ xong là hết lương 🥹', at: -999 },
  { id: 'o5', who: 'bong', text: 'đầu tháng mà nghe như cuối tháng z 😂', at: -999 },
  { id: 'o6', kind: 'divider', text: 'Thứ Tư 19:45', at: -999 },
  { id: 'o7', who: 'bong', text: 'cuối tuần này ai đi đám cưới hong 💒', at: -999 },
  { id: 'o8', who: 'meou', text: 'đi mà chưa bít mừng nhiu 😵', at: -999 },
  { id: 'time', kind: 'divider', text: 'Hôm nay 21:08', at: -999 },
  { id: 'old', who: 'bong', text: 'cuối tuần đi cf hong cả nhà ☕', at: -999 },
  { id: 'p1', who: 'me', text: 'lương mới về 3 bữa mà ví còn 500k 🥲', type: [-46, 18], at: 24, big: { x: 1812, y: 118, rot: 1.2 } },
  { id: 'p2', who: 'me', text: 'mấy tháng nữa Tết r, lấy gì lì xì đây 🧧😭', type: [42, 84], at: B(1, 2), big: { x: 1790, y: 322, rot: -1 } },
  { id: 'm1', who: 'meou', text: 't cũng z 😭 để dành xong lại rút xài sạch 🫠', typing: 104, at: B(2, 1), big: { x: 66, y: 150, rot: -1.4 } },
  { id: 'b1', who: 'bong', text: 'mún để dành mà hong bít bắt đầu từ đâu 😵‍💫', typing: 156, at: B(3, 1), big: { x: 92, y: 372, rot: 1 } },
  { id: 'bo1', who: 'bo', text: 'thử Quỹ MoMo đi 👀 giờ nó tự góp theo lịch luôn', typing: 228, at: B(4, 2), big: { x: 66, y: 596, rot: -0.8 } },
  { id: 'card', who: 'bo', kind: 'card', at: B(5) },
  { id: 'p3', who: 'me', text: 'ủa app tự trừ tiền hả, sợ lắm 😨', type: [318, 354], at: B(6), big: { x: 1806, y: 610, rot: 1.4 } },
  { id: 'bo2', who: 'bo', text: 'hong, báo trước 1 ngày á, hong thích thì bỏ qua 👌', typing: 374, at: B(6, 3), big: { x: 92, y: 806, rot: 0.9 } },
  // months later
  { id: 'tet', kind: 'divider', text: 'Tết 2027 🧧', at: e + 2 },
  { id: 'p4', who: 'me', text: 'Tết này lì xì đủ cả nhà rồi nha 🧧🥳', type: [e + 14, e + 52], at: e + 60, reacts: [e + 76, e + 84, e + 92], big: { x: 1800, y: 300, rot: -1.2 } },
  { id: 'm2', who: 'meou', text: 'ủa đỉnh z 😳 chỉ t với', typing: e + 86, at: e + 105, big: { x: 84, y: 250, rot: -1.2 } },
  { id: 'b2', who: 'bong', text: 't cũng mới tạo quỹ nè ✨', typing: e + 114, at: e + 135, big: { x: 108, y: 520, rot: 1.1 } },
];
export const msg = (id) => MESSAGES.find((m) => m.id === id);

// ---------------------------------------------------------------- the product part (frames)
const d = T.drop;
export const REVEAL = {
  pushToCard: T.tapCard - 30,
  splash: T.tapCard + 3, // the card grows into the MoMo splash screen
  tapCreate: d + 30,
  toCreate0: d + 34,
  tapMot: d + 43,
  selMot: d + 45,
  tapNext: d + 51,
  toCreate1: d + 54,
};

const s = T.start;
export const START = {
  title: s,
  bubble: s + 8,
  close: s + 30, //   camera goes into "Bắt đầu nhanh"
  tapTet: s + 60,
  ringNote: s + 68,
  toAuto: s + 90, //  the app works out the amount per transfer
  lift: s + 105,
  wide: s + 135,
  heart: s + 150,
  out: s + 168,
};

const a = T.auto;
export const AUTO = {
  title: a,
  bubble: a + 8,
  close: a + 30,
  tapCta: a + 45,
  planUp: a + 50, //   "Kế hoạch đã sẵn sàng!"
  ringPlan: a + 75,
  heart1: a + 96,
  planDown: a + 102,
  dayFlip: a + 108, // one day before the transfer
  noticeUp: a + 110, // "Nhắc trước · Tự động góp"
  swapBubble: a + 112,
  ringWhen: a + 135,
  ringSkip: a + 165,
  tapOk: a + 186,
  noticeDown: a + 191,
  cele: a + 200, //    first automatic transfer
  heart2: a + 210,
  out: a + 228,
};

const p = T.protect;
export const PROTECT = {
  title: p,
  bubble: p + 8,
  tapOut: p + 10,
  sheetUp: p + 13,
  close: p + 28,
  keys: [p + 42, p + 47, p + 52, p + 57, p + 62, p + 67], // 4 5 0 0 0 0
  tapCta: p + 79,
  khoan: p + 85, //    "Khoan đã nè!" lands on beat 6
  ringStay: p + 120,
  tapStay: p + 150,
  khoanOut: p + 153,
  swapCaption: p + 160,
  toRaid: p + 165, //  withdrawing from the Tết Quỹ
  ringDelay: p + 180,
  ringTip: p + 208,
  heart: p + 212,
  out: p + 228,
};

const r = T.result;
export const RESULT = {
  title: r,
  bubble: r + 8,
  gauge: r + 6,
  step2: r + 30, // second transfer
  step3: r + 60, // third transfer: goal reached
  heart: r + 76,
  out: r + 104,
};

export const END = {
  appOut: e - 14,
  out: e + 166,
};

const o = T.outro;
export const OUTRO = { logo: o, tagline: o + BEAT, mascot: o + 34, sources: o + 50 };

// ---------------------------------------------------------------- copy shown beside the phone
export const COPY = {
  tagline: 'Tiền nào việc nấy',
  start: { no: '01', title: 'Bắt đầu nhanh', caption: ['Chọn việc sắp tới.', 'MoMo tính sẵn phần còn lại.'] },
  auto: {
    no: '02',
    title: 'Tự động góp',
    caption1: ['Đặt một lần.', 'Lương về là tự góp.'],
    caption2: ['Luôn báo trước 1 ngày.', 'Không thích thì bỏ qua.'],
  },
  protect: {
    no: '03',
    title: 'Khoan đã nè!',
    caption1: ['Sắp tiêu lố?', 'MoMo hỏi lại trước đã.'],
    caption2: ['Định rút quỹ Tết?', 'Thấy ngay mục tiêu bị chậm.'],
  },
  result: { no: '✓', title: 'Tết tới, quỹ đủ', caption: ['Góp đều 3 lần.', 'Tiền sinh hoạt vẫn nguyên.'] },
  sources:
    'Nguồn: phỏng vấn 8 người dùng (nhóm thực hiện) · bình luận TikTok và đánh giá App Store · dữ liệu case MoMo · Cimigo qua VnExpress (Tết 2023) · Tuổi Trẻ (09/2025)',
  concept: 'Video ý tưởng · Đồ án môn học Fulbright × MoMo · Đoạn chat được dựng lại từ nghiên cứu, không phải người thật',
};

// ---------------------------------------------------------------- sound cues
// { f: frame, s: sound name (audio/make_audio.py), g: gain 0..1, pan: -1..1 }
const rnd = (() => {
  let x = 20261213;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
})();

export function buildCues() {
  const c = [];
  const add = (f, snd, g = 1, pan = 0) => c.push({ f: Math.round(f * 100) / 100, s: snd, g, pan });

  for (const m of MESSAGES) {
    if (m.at < 0) continue;
    if (m.who === 'me' && m.type) {
      // key clicks while typing: about 11 a second, a little uneven, like thumbs
      let f = Math.max(0, m.type[0]);
      const loud = m.at >= T.build ? 1.9 : 1; // typing has to cut through once the music is in
      while (f < m.type[1]) {
        add(f, `key${1 + Math.floor(rnd() * 4)}`, (0.5 + rnd() * 0.25) * loud, 0.22);
        f += 2.1 + rnd() * 1.6;
      }
      add(m.at - 1, 'send', 0.9, 0.25);
    } else if (m.kind === 'card') {
      add(m.at, 'card', 0.9, -0.2);
    } else if (m.who && m.who !== 'me') {
      add(m.at, 'receive', 0.9, -0.25);
    } else if (m.kind === 'divider') {
      add(m.at, 'swish', 0.35);
    }
    for (const rf of m.reacts || []) add(rf, 'react', 0.7, 0.2);
  }

  // into the product
  add(REVEAL.pushToCard, 'swish', 0.5);
  add(T.tapCard, 'tap', 1);
  add(REVEAL.tapCreate, 'tap', 0.7, 0.2);
  add(REVEAL.tapMot, 'tap', 0.7, 0.2);
  add(REVEAL.tapNext, 'tap', 0.7, 0.2);

  // 01
  add(START.title - 2, 'whoosh', 0.55, -0.3);
  add(START.bubble + 2, 'pop', 0.7, -0.5);
  add(START.close, 'swish', 0.55, 0.2);
  add(START.tapTet, 'tap', 0.9, 0.2);
  add(START.tapTet + 3, 'coin', 0.45, 0.2);
  add(START.toAuto, 'swish', 0.5, 0.2);
  add(START.lift, 'sparkle', 0.7, 0.2);
  add(START.wide, 'swish', 0.45);
  add(START.heart, 'react', 0.9, -0.4);

  // 02
  add(AUTO.title - 2, 'whoosh', 0.55, -0.3);
  add(AUTO.bubble + 2, 'pop', 0.7, -0.5);
  add(AUTO.close, 'swish', 0.5, 0.2);
  add(AUTO.tapCta, 'tap', 0.9, 0.2);
  add(AUTO.planUp + 8, 'success', 0.75, 0.2);
  add(AUTO.heart1, 'react', 0.9, -0.4);
  add(AUTO.dayFlip, 'swish', 0.5);
  add(AUTO.noticeUp + 9, 'headsup', 0.95, 0.2);
  add(AUTO.swapBubble + 3, 'pop', 0.7, -0.5);
  add(AUTO.ringSkip, 'tick', 0.6, 0.2);
  add(AUTO.tapOk, 'tap', 0.9, 0.2);
  add(AUTO.cele + 2, 'coin', 0.9, 0.2);
  add(AUTO.cele + 6, 'sparkle', 0.6, 0.2);
  add(AUTO.heart2, 'react', 0.9, -0.4);

  // 03
  add(PROTECT.title - 2, 'whoosh', 0.55, -0.3);
  add(PROTECT.bubble + 2, 'pop', 0.7, -0.5);
  add(PROTECT.tapOut, 'tap', 0.8, 0.2);
  add(PROTECT.close, 'swish', 0.5, 0.2);
  PROTECT.keys.forEach((f) => add(f, 'digit', 0.9, 0.2));
  add(PROTECT.tapCta, 'tap', 0.9, 0.2);
  add(PROTECT.khoan + 4, 'khoan', 1, 0.15);
  add(PROTECT.ringStay, 'tick', 0.6, 0.2);
  add(PROTECT.tapStay, 'tap', 0.9, 0.2);
  add(PROTECT.toRaid, 'swish', 0.55, 0.2);
  add(PROTECT.ringDelay, 'soft', 0.8, 0.2);
  add(PROTECT.ringTip, 'tick', 0.6, 0.2);
  add(PROTECT.heart, 'react', 0.9, -0.4);

  // result
  add(RESULT.title - 2, 'whoosh', 0.55, -0.3);
  add(RESULT.bubble + 2, 'pop', 0.7, -0.5);
  add(RESULT.step2, 'coin', 0.9, 0.3);
  add(RESULT.step3, 'coin', 0.9, 0.3);
  add(RESULT.step3 + 4, 'success', 1, 0.1);
  add(RESULT.step3 + 6, 'sparkle', 0.8, 0.3);
  add(RESULT.heart, 'react', 0.9, -0.4);

  // back to the chat, then the end card
  add(END.appOut, 'whoosh', 0.5);
  add(OUTRO.logo - 3, 'whoosh', 0.6);
  add(OUTRO.tagline, 'sparkle', 0.5);

  return c.sort((x, y) => x.f - y.f);
}

// What the audio script needs to know about the music.
export const MUSIC = {
  bpm: 120,
  fps: FPS,
  frames: DURATION,
  build: T.build,
  drop: T.drop,
  sections: [T.start, T.auto, T.protect, T.result],
  breakdown: T.endChat,
  outro: T.outro,
};
