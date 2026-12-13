import { Easing, interpolate, spring } from 'remotion';

export const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

export const E = {
  linear: (t) => t,
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  outQuint: Easing.out(Easing.poly(5)),
  outBack: Easing.out(Easing.back(1.5)),
  outBackSoft: Easing.out(Easing.back(1.1)),
};

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (t) => Math.max(0, Math.min(1, t));

// 0 → 1 between frames a and b
export const ramp = (f, a, b, from = 0, to = 1, easing = E.out) => interpolate(f, [a, b], [from, to], { ...CL, easing });

// springy 0 → 1 starting at `at`
export const spr = (f, at, config) =>
  f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 13, stiffness: 170, mass: 0.7, ...config } });

// quick up, slower down: 0 → peak → 0
export const pulse = (f, at, up = 3, down = 14, peak = 1) => {
  if (f < at || f > at + up + down) return 0;
  if (f < at + up) return peak * ((f - at) / up);
  return peak * (1 - E.out((f - at - up) / down));
};

// in at `a`, out at `b`
export const band = (f, a, b, fadeIn = 8, fadeOut = 8) =>
  Math.min(ramp(f, a, a + fadeIn), 1 - ramp(f, b - fadeOut, b, 0, 1, E.in));

// Keyframed object: keys = [{ at, to: {...}, dur, ease }], the first key is the starting value.
export function track(frame, keys) {
  let cur = { ...keys[0].to };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (frame <= k.at) break;
    const t = Math.min(1, (frame - k.at) / (k.dur || 1));
    const e = (k.ease || E.inOut)(t);
    const next = { ...cur };
    for (const key of Object.keys(k.to)) next[key] = lerp(cur[key], k.to[key], e);
    cur = next;
  }
  return cur;
}

// deterministic pseudo-random 0..1 from an integer seed
export const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// split text into what a person sees as single characters (keeps emoji whole)
const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;
export const graphemes = (text) => (seg ? Array.from(seg.segment(text), (x) => x.segment) : Array.from(text));
