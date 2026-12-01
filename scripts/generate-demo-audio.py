"""
Generates ORIGINAL, royalty-free demo audio for BhaktiSwaram.

Every sound here is synthesised from scratch (sine waves, Karplus-Strong
plucks, noise) using only numpy, so the output is free of any third-party
copyright. These files are placeholders for development and demos; replace
them with licensed devotional recordings before launch.

Usage:  python3 scripts/generate-demo-audio.py public/audio/demo
Requires: numpy, ffmpeg on PATH.
"""
import os, subprocess, sys, wave
import numpy as np

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio/demo"

def env(n, a=0.02, r=0.3):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    na = min(na, n // 2); nr = min(nr, n - na)
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr) ** 2
    return e

def flute(freq, dur, amp=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = np.random.randn(n) * 0.015
    return amp * (s + breath) * env(n, 0.08, min(0.5, dur * 0.4))

def veena(freq, dur, amp=0.35):
    n = int(dur * SR); p = int(SR / freq)
    buf = np.random.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return amp * out * env(n, 0.002, 0.2)

def voice(freq, dur, amp=0.2):
    """Soft, wordless 'aah' – a chant-like tone."""
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.008 * np.sin(2 * np.pi * 4.6 * t)
    ph = 2 * np.pi * np.cumsum(freq * vib) / SR
    s = sum((0.9 ** k) / k * np.sin(k * ph) for k in range(1, 9))
    return amp * s * env(n, 0.25, min(0.8, dur * 0.5))

def bell(freq, dur=4.0, amp=0.18):
    n = int(dur * SR); t = np.arange(n) / SR
    parts = [(1, 1.0, 1.2), (2.76, .5, 2.0), (5.4, .3, 3.0), (8.93, .15, 4.0), (0.5, .4, 0.8)]
    s = sum(a * np.sin(2 * np.pi * freq * r * t) * np.exp(-t * d) for r, a, d in parts)
    return amp * s * env(n, 0.001, 0.5)

def tanpura(sa, dur, amp=0.12):
    n = int(dur * SR); out = np.zeros(n)
    cycle = [sa * 1.5 / 2, sa, sa, sa / 2]
    step = 0.9; t0 = 0.0; k = 0
    while t0 < dur:
        f = cycle[k % 4]; m = int(min(4.5, dur - t0) * SR)
        if m <= 0: break
        t = np.arange(m) / SR
        s = sum((1 / h) * np.sin(2 * np.pi * f * h * t * (1 + 0.0004 * h)) for h in range(1, 12))
        s *= np.exp(-t * 0.5) * (1 + 0.3 * np.sin(2 * np.pi * 0.7 * t))
        i0 = int(t0 * SR); out[i0:i0 + m] += s[: n - i0]
        t0 += step; k += 1
    return amp * out / 3

def drum(dur, bpm, pattern, amp=0.25):
    n = int(dur * SR); out = np.zeros(n); beat = 60 / bpm
    i = 0; t0 = 0.0
    while t0 < dur:
        kind = pattern[i % len(pattern)]
        if kind:
            m = int(0.35 * SR); t = np.arange(m) / SR
            if kind == 1:   # low, mridangam-like thom
                s = np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
            else:           # bright click, chenda/kanjira-like
                s = (np.random.randn(m) * np.exp(-t * 60) * 0.5 + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 25)) * 0.6
            i0 = int(t0 * SR); out[i0:i0 + m] += s[: max(0, n - i0)][:m]
        t0 += beat / 2; i += 1
    return amp * out

def reverb(x, secs=2.2, wet=0.25):
    n = int(secs * SR)
    ir = np.random.randn(n) * np.exp(-np.linspace(0, 7, n)); ir /= np.abs(ir).sum() / 8
    N = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return (1 - wet) * x + wet * y / (np.abs(y).max() + 1e-9) * np.abs(x).max()

def melody(rng, scale, sa, dur, inst, bpm, octave_span=2, rest_p=0.12):
    out = np.zeros(int(dur * SR)); beat = 60 / bpm
    notes = [sa * 2 ** (c / 12) * 2 ** o for o in range(octave_span) for c in scale] + [sa * 2]
    idx = len(scale) // 2; t = 2.0
    while t < dur - 3:
        phrase_len = rng.integers(4, 9)
        for j in range(phrase_len):
            length = beat * rng.choice([0.5, 1, 1, 1, 2, 2, 3])
            if j == phrase_len - 1: length = beat * 3
            if rng.random() > rest_p:
                f = notes[idx]; seg = inst(f, length * 1.15)
                i0 = int(t * SR); out[i0:i0 + len(seg)] += seg[: len(out) - i0]
            idx = int(np.clip(idx + rng.choice([-2, -1, -1, 1, 1, 2, 0]), 0, len(notes) - 1))
            t += length
            if t >= dur - 3: break
        idx = rng.choice([0, len(scale), len(scale) // 2]); t += beat * 1.5
    return out

TRACKS = [
    # slug, scale (semitones), Sa (Hz), bpm, seconds, instrument, drums, bells
    ("dawn-mohanam",       [0, 2, 4, 7, 9],        196.0, 64, 84, flute, None,            True),
    ("temple-steps",       [0, 2, 4, 5, 7, 9, 11], 220.0, 92, 78, veena, [1, 0, 2, 2, 1, 2, 0, 2], False),
    ("evening-hindolam",   [0, 3, 5, 8, 10],       174.6, 58, 90, flute, None,            True),
    ("om-meditation",      [0, 2, 3, 7],           130.8, 40, 96, voice, None,            True),
    ("festival-kalyani",   [0, 2, 4, 6, 7, 9, 11], 233.1, 108, 72, veena, [1, 2, 2, 1, 2, 2, 1, 2], True),
    ("aarti-madhyamavati", [0, 2, 5, 7, 10],       207.7, 76, 80, flute, [1, 0, 0, 2, 1, 0, 2, 0], True),
]

def render(slug, scale, sa, bpm, dur, inst, pat, bells, seed):
    rng = np.random.default_rng(seed); np.random.seed(seed)
    mix = tanpura(sa / 2, dur)
    mix += melody(rng, scale, sa, dur, inst, bpm)
    if inst is voice:
        mix += 0.6 * melody(rng, scale, sa / 2, dur, voice, bpm, octave_span=1, rest_p=0.3)
    if pat: mix += drum(dur, bpm, pat)
    if bells:
        for t0 in np.arange(0.5, dur - 4, 60 / bpm * 16):
            b = bell(sa * 4); i0 = int(t0 * SR); mix[i0:i0 + len(b)] += b[: len(mix) - i0]
    mix = reverb(mix)
    mix *= env(len(mix), 2.5, 4.0)
    mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.2) * 0.85
    return mix

def main():
    os.makedirs(OUT, exist_ok=True)
    for i, (slug, scale, sa, bpm, dur, inst, pat, bells) in enumerate(TRACKS):
        x = render(slug, scale, sa, bpm, dur, inst, pat, bells, 108 + i)
        wav = os.path.join(OUT, slug + ".wav")
        with wave.open(wav, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((x * 32767).astype(np.int16).tobytes())
        mp3 = os.path.join(OUT, slug + ".mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame",
                        "-b:a", "64k", "-metadata", "title=BhaktiSwaram demo – " + slug,
                        "-metadata", "comment=Original synthesised placeholder audio (CC0)", mp3], check=True)
        os.remove(wav); print("wrote", mp3)

if __name__ == "__main__":
    main()
