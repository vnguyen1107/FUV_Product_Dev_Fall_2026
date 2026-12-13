#!/usr/bin/env python3
"""Sound for the Quỹ MoMo concept video.

Two parts, both made from maths (sine waves and filtered noise), so nothing here is licensed or copied:

1. Sound effects (typing, send, receive, taps, heads-up, "Khoan đã nè!", success...), placed at the frames
   listed in audio/cues.json. `npm run audio` writes that file from src/timeline.mjs first, so picture and
   sound always agree.
2. A TEMPORARY backing beat at 120 BPM (four bars of build, then a drop). It only exists so the cuts have
   something to land on. Replace it with a real royalty-free track before the final video: save the track as
   audio/music.mp3 (or .wav / .m4a) and run `npm run audio` again. Your track is then used instead of the
   beat, lined up so that its own drop lands on the video's drop:
       MUSIC_DROP_SECONDS=22.5 npm run audio     (where the drop is in your track, in seconds)
       MUSIC_GAIN=0.4                            (optional: how loud your track is, 0 to 1)

Output: public/audio/mix.wav (what the video plays) and audio/out/{sfx,music}.wav for checking.
Needs python3 + numpy. ffmpeg is needed only when you bring your own music file.
"""
import json
import os
import subprocess
import wave

import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CFG = json.load(open(os.path.join(HERE, 'cues.json'), encoding='utf-8'))
M = CFG['music']
FPS = M['fps']
TOTAL = M['frames'] / FPS
N = int(SR * TOTAL)
BEAT = 60.0 / M['bpm']
BAR = 4 * BEAT
S16 = BEAT / 4
MUSIC_DROP_SECONDS = float(os.environ.get('MUSIC_DROP_SECONDS', '16'))
MUSIC_GAIN = float(os.environ.get('MUSIC_GAIN', '0.45'))
BEAT_GAIN = 0.67  # the temporary beat against the effects: the effects must stay easy to hear
MASTER = 1.45  # overall loudness of the finished mix (the limiter below keeps peaks safe)
rng = np.random.default_rng(11)


def sec(frame):
    return frame / FPS


def tt(dur):
    return np.arange(int(SR * dur)) / SR


def fade(x, a=0.001, r=0.006):
    n = len(x)
    na, nr = max(1, min(n, int(SR * a))), max(1, min(n, int(SR * r)))
    e = np.ones(n)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return x * e


def sweep_phase(f):
    return 2 * np.pi * np.cumsum(f) / SR


def fft_filter(x, shape):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(spec * shape(f), len(x))


def lp(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order))


def hp(fc, order=2):
    return lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-6)) ** (2 * order))


def bp(lo, hi, order=2):
    return lambda f: lp(hi, order)(f) * hp(lo, order)(f)


def norm(x, peak):
    m = float(np.max(np.abs(x)))
    return x * (peak / m) if m > 0 else x


def place(buf, x, at, gain=1.0):
    i = int(round(SR * at))
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += x[:n] * gain
    return buf


def seq(notes):
    end = max(at + len(x) / SR for at, x in notes)
    buf = np.zeros(int(SR * end) + 2)
    for at, x in notes:
        place(buf, x, at)
    return buf


# ------------------------------------------------------------------ sound effects
def key(pitch=1.0):
    """One soft keyboard tap: a tiny noise click + a short 'tock' body."""
    t = tt(0.05)
    click = fft_filter(rng.standard_normal(len(t)), lp(5500, 1)) * np.exp(-t / 0.0014) * 0.55
    body = np.sin(2 * np.pi * 1180 * pitch * t) * np.exp(-t / 0.0055) * 0.5
    thock = np.sin(2 * np.pi * 340 * pitch * t) * np.exp(-t / 0.011) * 0.4
    return fade(click + body + thock, 0.0004, 0.006)


def pop(f0=470, f1=900, dur=0.2, tau=0.05, rise=0.016):
    """Bubble 'pop': the pitch jumps up, then dies away."""
    t = tt(dur)
    f = f1 - (f1 - f0) * np.exp(-t / rise)
    ph = sweep_phase(f)
    a = (1 - np.exp(-t / 0.002)) * np.exp(-t / tau)
    return fade((np.sin(ph) + 0.22 * np.sin(2 * ph)) * a)


def send():
    """Quick upward 'swoop' for a message you send."""
    dur = 0.17
    t = tt(dur)
    f = 520 * (2.9 ** (t / dur))
    a = np.sin(np.pi * t / dur) ** 1.4
    hiss = fft_filter(rng.standard_normal(len(t)), lp(3200, 1)) * a * 0.35
    return fade(np.sin(sweep_phase(f)) * a * 0.6 + hiss)


def bell(f, dur=0.6, tau=0.18, gain=0.5):
    """Small glassy bell note."""
    t = tt(dur)
    parts = ((1.0, 1.0), (2.0, 0.34), (3.0, 0.12), (4.2, 0.05))
    x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (tau / m ** 0.7)) for m, a in parts)
    return fade(x * (1 - np.exp(-t / 0.0012)) * gain, 0.0008, 0.03)


def air(dur, f_from, f_to, peak=0.72, rise=2.2, fall=1.6):
    """Noise through a band that slides from f_from to f_to (the 'air' of a whoosh or a riser)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    steps = 10  # a few fixed bands, cross-faded along the sweep
    cents = f_from * (f_to / f_from) ** (np.arange(steps) / (steps - 1))
    pos = (t / dur) * (steps - 1)
    y = np.zeros(n)
    for k, fc in enumerate(cents):
        w = np.clip(1 - np.abs(pos - k), 0, 1)
        y += fft_filter(x, bp(fc * 0.7, fc * 1.4, 2)) * w
    pk = peak * dur
    a = np.where(t < pk, (t / pk) ** rise, (np.maximum(dur - t, 0) / (dur - pk)) ** fall)
    return fade(y * a, 0.01, 0.02)


def whoosh(dur=0.5):
    """Air rush into a new chapter, with a small sparkle at its peak."""
    pk = 0.72 * dur
    return seq([(0.0, norm(air(dur, 320, 4800), 0.5)), (pk - 0.02, bell(2093.0, 0.6, 0.2, 0.14)), (pk + 0.05, bell(3135.96, 0.6, 0.18, 0.09))])


def swish():
    """Short soft air for a camera move."""
    return air(0.24, 700, 3200, peak=0.5, rise=1.5, fall=1.5)


def soft_tone(f, dur=0.26, tau=0.085):
    t = tt(dur)
    x = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t) + 0.07 * np.sin(2 * np.pi * 3 * f * t)
    a = (1 - np.exp(-t / 0.006)) * np.exp(-t / tau)
    return fade(x * a * 0.6, 0.002, 0.03)


def sparkle():
    """A handful of tiny high bells."""
    notes = [(0.0, 2637.0), (0.05, 3520.0), (0.11, 3135.96), (0.17, 4186.0), (0.25, 3520.0), (0.33, 5274.0)]
    return seq([(at, bell(f, 0.32, 0.07, 0.2)) for at, f in notes])


def success():
    """Rising four-note chime: C E G C."""
    notes = (1046.5, 1318.51, 1567.98, 2093.0)
    return seq([(i * 0.085, bell(f, 0.55 + 0.25 * (i == 3), 0.16 + 0.12 * (i == 3), 0.4)) for i, f in enumerate(notes)])


# name: (samples, peak level in the mix, seconds from the start of the sound to its "hit")
SFX = {
    'key1': (key(1.00), 0.17, 0), 'key2': (key(0.93), 0.15, 0), 'key3': (key(1.07), 0.16, 0), 'key4': (key(0.82), 0.18, 0),
    'send': (send(), 0.36, 0),
    'receive': (pop(), 0.40, 0),
    'pop': (pop(300, 620, 0.16, 0.045, 0.012), 0.30, 0),  # a big bubble flies in beside the phone
    'react': (bell(2637.0, 0.16, 0.035, 0.26), 0.24, 0),  # the heart
    'card': (seq([(0.0, bell(1174.66, 0.55, 0.16, 0.42)), (0.095, bell(1760.0, 0.8, 0.24, 0.46))]), 0.46, 0),
    'tap': (pop(640, 860, 0.08, 0.016, 0.006), 0.36, 0),
    'digit': (pop(980, 1320, 0.07, 0.013, 0.004), 0.27, 0),  # a number on the in-app keypad
    'tick': (bell(1975.5, 0.09, 0.02, 0.2), 0.24, 0),
    'coin': (seq([(0.0, bell(1567.98, 0.4, 0.085, 0.42)), (0.075, bell(2093.0, 0.75, 0.2, 0.46))]), 0.40, 0),
    'headsup': (seq([(0.0, soft_tone(659.25)), (0.15, soft_tone(880.0, 0.4, 0.13))]), 0.48, 0),
    'khoan': (seq([(0.0, soft_tone(622.25)), (0.17, soft_tone(466.16, 0.42, 0.14))]), 0.55, 0),
    'soft': (soft_tone(523.25, 0.3, 0.1), 0.36, 0),
    'success': (success(), 0.46, 0),
    'sparkle': (sparkle(), 0.28, 0),
    'whoosh': (whoosh(), 0.34, 0.72 * 0.5),
    'swish': (swish(), 0.20, 0.12),
}


def render_sfx():
    left, right = np.zeros(N), np.zeros(N)
    for cue in CFG['cues']:
        x, level, hit = SFX[cue['s']]
        x = norm(x, level) * cue.get('g', 1.0)
        ang = (cue.get('pan', 0.0) + 1) * np.pi / 4  # constant-power pan, 1.0 in the centre
        at = sec(cue['f']) - hit
        place(left, x, at, np.cos(ang) * 1.4142)
        place(right, x, at, np.sin(ang) * 1.4142)
    return left, right


# ------------------------------------------------------------------ the temporary beat
def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def kick():
    t = tt(0.34)
    f = 46 + 110 * np.exp(-t / 0.026)
    body = np.sin(sweep_phase(f)) * np.exp(-t / 0.14)
    click = fft_filter(rng.standard_normal(len(t)), bp(1500, 6000)) * np.exp(-t / 0.004) * 0.22
    return fade(body + click, 0.0005, 0.03)


def clap():
    t = tt(0.3)
    n = fft_filter(rng.standard_normal(len(t)), bp(950, 5200))
    env = np.zeros(len(t))
    for d in (0.0, 0.011, 0.022):
        i = int(d * SR)
        env[i:] = np.maximum(env[i:], np.exp(-t[:len(t) - i] / (0.01 if d < 0.02 else 0.085)))
    return fade(n * env, 0.0005, 0.02)


def hat(tau=0.014, dur=0.06):
    t = tt(dur)
    n = fft_filter(rng.standard_normal(len(t)), hp(7600, 3))
    return fade(n * np.exp(-t / tau), 0.0003, 0.004)


def crash(dur=1.8, tau=0.46):
    t = tt(dur)
    n = fft_filter(rng.standard_normal(len(t)), hp(3600, 2))
    return fade(n * np.exp(-t / tau), 0.001, 0.08)


def boom():
    t = tt(1.3)
    return fade(np.sin(sweep_phase(34 + 70 * np.exp(-t / 0.09))) * np.exp(-t / 0.42), 0.001, 0.1)


def synth(f, dur, fc, tau, attack=0.004, detune=0.006, sustain=0.0, release=0.03):
    """Two slightly detuned saw-like voices, built from harmonics so the tone is already filtered."""
    t = tt(dur)
    x = np.zeros(len(t))
    for d in (-detune, detune):
        ff = f * (1 + d)
        for n in range(1, 60):
            if n * ff > SR * 0.45:
                break
            amp = (1 / n) / np.sqrt(1 + (n * ff / fc) ** 4)
            if amp < 0.003:
                break
            x += amp * np.sin(2 * np.pi * n * ff * t + rng.uniform(0, 2 * np.pi))
    env = (1 - np.exp(-t / attack)) * (sustain + (1 - sustain) * np.exp(-t / tau))
    return fade(x * env * 0.5, 0.001, release)


def pluck(f, dur=0.55, tau=0.15):
    t = tt(dur)
    x = np.sin(2 * np.pi * f * t) + 0.36 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.06) + 0.14 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.03)
    return fade(x * (1 - np.exp(-t / 0.002)) * np.exp(-t / tau) * 0.5, 0.001, 0.03)


# chord: (bass note, the three notes of the stab and pad, four notes for the lead). MIDI numbers, C major / A minor.
CH = {
    'Am': (45, (57, 60, 64), (69, 72, 76, 81)),
    'F': (41, (57, 60, 65), (69, 72, 77, 81)),
    'C': (48, (55, 60, 64), (67, 72, 76, 79)),
    'G': (43, (55, 59, 62), (67, 71, 74, 79)),
}
BUILD_BAR = int(round(sec(M['build']) / BAR))  # 4
DROP_BAR = int(round(sec(M['drop']) / BAR))  # 8
BREAK_BAR = int(round(sec(M['breakdown']) / BAR))  # 22
OUTRO_BAR = int(round(sec(M['outro']) / BAR))  # 25
END_BAR = int(round(TOTAL / BAR))  # 28
SECTION_BARS = sorted({int(round(sec(f) / BAR)) for f in M['sections']})  # 9, 12, 16, 20
PROG = {}
for b in range(DROP_BAR, BREAK_BAR):
    PROG[b] = ('Am', 'F', 'C', 'G')[(b - DROP_BAR) % 4]
PROG[BREAK_BAR - 2], PROG[BREAK_BAR - 1] = 'F', 'G'  # lift, so the happy ending lands on C
for b, c in zip(range(BUILD_BAR, DROP_BAR), ('Am', 'Am', 'F', 'G')):
    PROG[b] = c
for b, c in zip(range(BREAK_BAR, OUTRO_BAR), ('C', 'Am', 'F')):
    PROG[b] = c

# The "Khoan đã nè!" stop: the beat holds its breath while the pop-up lands, and comes back on the next bar.
KHOAN = next((sec(c['f']) for c in CFG['cues'] if c['s'] == 'khoan'), None)
STOP_FROM = KHOAN - 0.03 if KHOAN else None
STOP_TO = (np.floor(KHOAN / BAR) + 1) * BAR if KHOAN else None


def stop_gate(n_fade=0.04):
    g = np.ones(N)
    if STOP_FROM is not None:
        a, b = int(SR * STOP_FROM), int(SR * STOP_TO)
        k = int(SR * n_fade)
        g[a:a + k] = np.linspace(1, 0, k)
        g[a + k:b] = 0
    return g


def reverb(x, wet=0.16):
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    out = []
    for seed in (5, 9):  # a different tail left and right
        ir = fft_filter(np.random.default_rng(seed).standard_normal(n), bp(300, 5200)) * np.exp(-t / 0.28)
        ir[: int(SR * 0.012)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        size = 1 << int(np.ceil(np.log2(len(x) + n)))
        out.append(np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)] * wet)
    return out


def render_music():
    drums, bass, keys, lead, pad, fx = (np.zeros(N) for _ in range(6))
    pump = np.ones(N)
    k_s, c_s, h_s, oh_s, boom_s = kick(), clap(), hat(), hat(0.07, 0.22), boom()

    def stopped(t):
        return STOP_FROM is not None and STOP_FROM <= t < STOP_TO

    def add_kick(t, vel=1.0):
        place(drums, k_s, t, 0.62 * vel)
        i = int(round(SR * t))
        n = min(int(SR * 0.3), N - i)
        if n > 0:
            pump[i:i + n] = np.minimum(pump[i:i + n], 1 - 0.6 * vel * np.exp(-np.arange(n) / SR / 0.11))

    # ---- build (under the chat, from the moment a friend starts to suggest Quỹ MoMo)
    for b in range(BUILD_BAR, DROP_BAR):
        t0 = b * BAR
        root, chord, _ = CH[PROG[b]]
        prog = (b - BUILD_BAR) / (DROP_BAR - BUILD_BAR)
        for m in chord:
            place(pad, synth(hz(m), BAR + 0.3, 500 + 1500 * prog, 9, attack=0.5, sustain=1.0, release=0.3), t0, 0.05 + 0.05 * prog)
        place(pad, synth(hz(root), BAR + 0.3, 300, 9, attack=0.4, sustain=1.0, release=0.3), t0, 0.10 + 0.05 * prog)
        if b >= BUILD_BAR + 1:  # a soft heartbeat
            soft_kick = fft_filter(k_s, lp(180 + 500 * prog))
            for q in range(4):
                place(drums, soft_kick, t0 + q * BEAT, 0.22 + 0.2 * prog)
        if b >= BUILD_BAR + 2:  # hats: 8ths, then 16ths
            for s in range(0, 16, 2 if b == BUILD_BAR + 2 else 1):
                place(drums, h_s, t0 + s * S16, 0.035 + 0.05 * prog)
        if b == DROP_BAR - 1:  # a roll that speeds up
            for j, s in enumerate((0, 2, 4, 6, 8, 9, 10, 11, 12, 12.5, 13, 13.5)):
                place(drums, c_s, t0 + s * S16, 0.10 + 0.012 * j)
    r0, r_len = (DROP_BAR - 2) * BAR, 2 * BAR - 0.26  # riser over the last two bars
    place(fx, norm(air(r_len, 300, 9000, peak=0.97, rise=2.6, fall=1.0), 1.0), r0, 0.16)
    tr = tt(r_len)
    place(fx, fade(np.sin(sweep_phase(220 * (4.0 ** (tr / tr[-1])))) * (tr / tr[-1]) ** 2, 0.05, 0.02), r0, 0.045)

    # ---- drop and the product part
    td = DROP_BAR * BAR
    place(fx, boom_s, td, 0.6)
    place(fx, crash(2.2, 0.6), td, 0.26)
    for b in range(DROP_BAR, BREAK_BAR):
        t0 = b * BAR
        root, chord, top = CH[PROG[b]]
        full = b > DROP_BAR  # the bar of the reveal is a little barer
        if b in SECTION_BARS or (STOP_TO is not None and abs(t0 - STOP_TO) < 1e-6):
            place(fx, crash(1.6, 0.4), t0, 0.16)
        lead_pat = {0: 0, 3: 2, 6: 3, 8: 2, 11: 1, 14: 2} if (b - DROP_BAR) % 2 else {0: 3, 3: 2, 6: 1, 8: 2, 11: 3, 14: 1}
        high = 12 if b >= BREAK_BAR - 2 else 0  # the result: lead goes up an octave
        for s in range(16):
            t = t0 + s * S16
            if stopped(t):
                continue
            if s % 4 == 0:
                add_kick(t)
            if s in (4, 12):
                place(drums, c_s, t, 0.30)
            if s % 4 == 2:
                place(drums, h_s, t, 0.13)
            elif full:
                place(drums, h_s, t, 0.045)
            if full and s == 14 and b % 2 == 1:
                place(drums, oh_s, t, 0.09)
            if s == 0 or s % 4 == 2:  # bass: on the bar, then the off-beats
                tb = tt(0.24)
                place(bass, synth(hz(root), 0.24, 380, 0.12) + 0.6 * fade(np.sin(2 * np.pi * hz(root) * tb) * np.exp(-tb / 0.12)), t, 0.30)
            if s in (0, 6, 10, 14) or (full and s == 3):  # chord stabs
                for m in chord:
                    place(keys, synth(hz(m), 0.3, 2400, 0.12), t, 0.075)
            if full and s in lead_pat:
                place(lead, pluck(hz(top[lead_pat[s]] + high)), t, 0.15 if b < DROP_BAR + 4 else 0.19)
    for j, s in enumerate((12, 13, 14, 15)):  # a little fill into the ending
        place(drums, c_s, (BREAK_BAR - 1) * BAR + s * S16, 0.14 + 0.03 * j)

    # ---- the happy ending in the chat: no drums, just warmth
    for b in range(BREAK_BAR, OUTRO_BAR):
        t0 = b * BAR
        root, chord, top = CH[PROG[b]]
        for m in chord:
            place(pad, synth(hz(m), BAR + 0.4, 1300, 9, attack=0.3, sustain=1.0, release=0.4), t0, 0.07)
        place(pad, synth(hz(root), BAR + 0.4, 320, 9, attack=0.2, sustain=1.0, release=0.4), t0, 0.12)
        for s, idx in ((0, 0), (4, 2), (8, 1), (12, 3)):
            place(lead, pluck(hz(top[idx]), 0.9, 0.3), t0 + s * S16, 0.10)
    place(fx, crash(2.0, 0.5), BREAK_BAR * BAR, 0.14)

    # ---- end card: bright C major hits under the logo and the two halves of the tagline, then let it ring
    to = OUTRO_BAR * BAR
    root, chord, top = CH['C']
    place(fx, boom_s, to, 0.5)
    place(fx, crash(2.6, 0.75), to, 0.22)
    for t_hit, g in ((to, 1.0), (to + BEAT, 0.8), (to + 2 * BEAT, 0.9)):
        add_kick(t_hit, 0.9 * g)
        for m in chord + (72,):
            place(keys, synth(hz(m), 1.6, 2600, 0.6), t_hit, 0.085 * g)
        place(bass, synth(hz(root), 1.2, 380, 0.5), t_hit, 0.26 * g)
    for m in chord:
        place(pad, synth(hz(m), 5.6, 1500, 9, attack=0.2, sustain=1.0, release=2.6), to, 0.07)
    for j, m in enumerate((72, 76, 79, 84, 88, 91)):
        place(lead, pluck(hz(m), 1.2, 0.4), to + 2 * BEAT + j * S16 * 2, 0.15)

    # ---- glue: the stop, the pump with the kick, an echo on the lead, a short room
    gate = stop_gate()
    drums, fx = drums * gate, fx * gate
    bass = bass * pump * gate
    keys = keys * (0.35 + 0.65 * pump) * gate
    pad = pad * (0.5 + 0.5 * pump) * gate
    lead = lead * gate
    d = int(SR * BEAT * 0.75)
    echo = np.zeros(N)
    echo[d:] += lead[:-d] * 0.34
    echo[2 * d:] += lead[:-2 * d] * 0.13
    room = reverb(keys * 0.9 + lead * 0.9 + drums * 0.12 + fx * 0.2)
    mid = drums + bass + fx + pad * 0.9
    left = mid + keys + lead * 0.85 + echo * 1.25 + room[0]
    right = mid + keys + lead + echo * 0.75 + room[1]

    # a breath of silence right before the drop
    g = np.ones(N)
    a, b_ = int(SR * (td - 0.26)), int(SR * td)
    k = int(SR * 0.05)
    g[a:a + k] = np.linspace(1, 0, k)
    g[a + k:b_] = 0
    return left * g * BEAT_GAIN, right * g * BEAT_GAIN


def load_user_music():
    """If audio/music.(mp3|wav|m4a...) exists, use it instead of the temporary beat."""
    for ext in ('wav', 'mp3', 'm4a', 'aac', 'flac', 'ogg'):
        path = os.path.join(HERE, 'music.' + ext)
        if not os.path.exists(path):
            continue
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, dtype='<f4').reshape(-1, 2).astype(np.float64)
        a /= max(1e-9, float(np.max(np.abs(a))))
        shift = int(round((sec(M['drop']) - MUSIC_DROP_SECONDS) * SR))  # line the two drops up
        out = np.zeros((N, 2))
        src0, dst0 = max(0, -shift), max(0, shift)
        n = min(len(a) - src0, N - dst0)
        if n > 0:
            out[dst0:dst0 + n] = a[src0:src0 + n]
        gate = stop_gate(0.03)
        print(f'using your track: {os.path.basename(path)} (its drop at {MUSIC_DROP_SECONDS}s, gain {MUSIC_GAIN})')
        return out[:, 0] * gate * MUSIC_GAIN, out[:, 1] * gate * MUSIC_GAIN
    return None


def duck_curve(sfx, depth=0.5, full_at=0.05, hop=0.004, attack=0.012, release=0.16):
    """Music dips a little under every effect: fast down, slow back up."""
    h = int(SR * hop)
    n = len(sfx) // h
    env = np.abs(sfx[: n * h]).reshape(n, h).max(axis=1)
    env = np.concatenate([env[3:], np.zeros(3)])  # look 12 ms ahead, so the dip is there when the sound starts
    out = np.zeros(n)
    v = 0.0
    ka, kr = np.exp(-hop / attack), np.exp(-hop / release)
    for i in range(n):
        v = env[i] + (v - env[i]) * (ka if env[i] > v else kr)
        out[i] = v
    full = np.interp(np.arange(len(sfx)), np.arange(n) * h + h / 2, out)
    return 1 - depth * np.clip(full / full_at, 0, 1)


def limiter(x, knee=0.6, ceiling=0.84):
    a = np.abs(x)
    over = a > knee
    y = x.copy()
    y[over] = np.sign(x[over]) * (knee + (ceiling - knee) * np.tanh((a[over] - knee) / (ceiling - knee)))
    return y


def db(x):
    return 20 * np.log10(max(1e-9, float(x)))


def rms(x):
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def write_wav(path, left, right):
    pcm = (np.clip(np.stack([left, right], axis=1), -1, 1) * 32767).astype('<i2')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    sl, sr_ = render_sfx()
    music = load_user_music() or render_music()
    ml, mr = music
    t = np.arange(N) / SR
    build, drop, brk, outro = sec(M['build']), sec(M['drop']), sec(M['breakdown']), sec(M['outro'])
    # How loud the music may be in each part. No music at all for the first four bars of the chat,
    # quiet under the chat while it builds, full in the product part, soft under the ending chat.
    level = np.interp(
        t,
        [build, build + 1.0, drop - 0.4, drop, brk - 0.3, brk + 0.5, outro - 0.15, outro, TOTAL - 2.8, TOTAL - 0.05],
        [0.0, 0.5, 0.85, 1.0, 1.0, 0.5, 0.5, 1.0, 1.0, 0.0],
    )
    dip = duck_curve(np.maximum(np.abs(sl), np.abs(sr_)))
    ml, mr = ml * level * dip, mr * level * dip

    trim = 0.9  # a little headroom, so the peaks survive the MP4's audio compression
    left, right = limiter((sl + ml) * MASTER) * trim, limiter((sr_ + mr) * MASTER) * trim
    out = os.path.join(ROOT, 'public', 'audio', 'mix.wav')
    write_wav(out, left, right)
    write_wav(os.path.join(HERE, 'out', 'sfx.wav'), sl * MASTER, sr_ * MASTER)
    write_wav(os.path.join(HERE, 'out', 'music.wav'), ml * MASTER, mr * MASTER)

    peak = max(np.max(np.abs(left)), np.max(np.abs(right)))
    print(f'wrote {os.path.relpath(out, ROOT)}: {TOTAL:.1f}s, peak {db(peak):.1f} dBFS, nan={bool(np.isnan(left).any())}')
    print('part              music RMS   effects RMS   effects peak   (dBFS, before the limiter)')
    for name, a, b in (('chat, no music', 0, build), ('chat, build', build, drop), ('product', drop, brk), ('ending chat', brk, outro), ('end card', outro, TOTAL)):
        s = slice(int(SR * a), int(SR * b))
        print(f'{name:16s} {db(rms((ml[s] + mr[s]) / 2 * MASTER)):9.1f} {db(rms((sl[s] + sr_[s]) / 2 * MASTER)):12.1f} {db(np.max(np.abs(sl[s])) * MASTER):13.1f}')


if __name__ == '__main__':
    main()
