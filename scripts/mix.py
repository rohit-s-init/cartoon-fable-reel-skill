"""Synthesises sound effects + a light comic music bed from <project>/out/events.json and mixes them
under the voiceover (vo/vo_final.wav; silence if it is missing).  Usage: python mix.py <project>
Output: <project>/out/audio_mix.wav (48 kHz stereo). Loudness is normalised later by mux.py.

Event types (from EVENTS() in scenes.js, each {t, type[, dur]}):
  whoosh buzz(dur) boing sizzle(dur) drip ding bonk plop tada flutter(dur) slurp(dur) burp trombone
  thunder rain(dur) music(dur)
Optional per-event "gain" (default 0.32; music 0.085) and "pan" (-1 left .. 1 right)."""
import json, os, sys, wave, numpy as np

SR = 48000
rng = np.random.default_rng(7)
P = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit("usage: python mix.py <project>")
ev = json.load(open(os.path.join(P, "out", "events.json"), encoding="utf-8"))
END = float(open(os.path.join(P, "out", "end.txt")).read())
N = int(END * SR) + SR // 10


def read_wav(p):
    with wave.open(p) as w:
        assert w.getframerate() == SR, w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return x


def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, r=None):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * (np.exp(-t / r) if r else 1)
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    # vectorised one-pole via lfilter-like recursion in chunks
    from itertools import accumulate
    y = np.array(list(accumulate(x * (1 - a), lambda p, v: p * a + v)), dtype=np.float32)
    return y
def highpass(x, fc): return x - lowpass(x, fc)
def sweep(f0, f1, d, shape="exp"):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == "exp" else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(f, d, harm=10):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 for k in range(1, harm + 1))
def norm(x, peak=1.0): return x / (np.abs(x).max() + 1e-9) * peak


def sfx(kind, dur=None):
    if kind == "whoosh":
        d = 0.38; n = rng.standard_normal(int(d * SR)).astype(np.float32)
        e = np.sin(np.pi * tt(d) / d) ** 2
        return norm(highpass(lowpass(n, 2200), 300) * e, 0.5)
    if kind == "buzz":
        t = tt(dur); f = 205 + 25 * np.sin(2 * np.pi * 3.1 * t) + 10 * np.sin(2 * np.pi * 7.3 * t)
        x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t))
        x = lowpass(x.astype(np.float32), 1500)
        fade = np.minimum(1, np.minimum(t / 0.3, (dur - t) / 0.3))
        return norm(x, 0.12) * fade
    if kind == "boing":
        d = 0.55; t = tt(d); f = 140 + 520 * (1 - np.exp(-t / 0.06)) + 60 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.2)
        return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22), 0.55)
    if kind == "sizzle":
        n = rng.standard_normal(int(dur * SR)).astype(np.float32)
        crack = (rng.random(n.size) < 0.004) * rng.standard_normal(n.size) * 4
        x = highpass(n * 0.3 + crack.astype(np.float32), 3000)
        t = tt(dur); return norm(x, 0.3) * np.minimum(1, np.minimum(t / 0.15, (dur - t) / 0.8))
    if kind == "drip":
        return norm(sweep(1600, 500, 0.12) * env(0.12, 0.002, 0.05), 0.45)
    if kind == "ding":
        d = 1.2; t = tt(d)
        return norm((np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 2637 * t) + 0.25 * np.sin(2 * np.pi * 3950 * t)) * env(d, 0.002, 0.35), 0.4)
    if kind == "bonk":
        d = 0.35; t = tt(d)
        return norm(sweep(180, 60, d) * env(d, 0.002, 0.08) + 0.3 * rng.standard_normal(t.size) * np.exp(-t / 0.01), 0.6)
    if kind == "plop":
        d = 0.16; return norm(sweep(900, 180, d) * env(d, 0.002, 0.06), 0.42)
    if kind == "tada":
        out = np.zeros(int(1.4 * SR), np.float32)
        for i, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
            p = pluck(f, 1.1) * 0.8; s0 = int(i * 0.09 * SR); out[s0:s0 + p.size] += p[:out.size - s0]
        return norm(out, 0.5)
    if kind == "flutter":
        t = tt(dur); n = rng.standard_normal(t.size).astype(np.float32)
        x = lowpass(n, 1800) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 16 * t)))
        return norm(x, 0.25) * np.minimum(1, np.minimum(t / 0.1, (dur - t) / 0.2))
    if kind == "slurp":
        t = tt(dur); n = rng.standard_normal(t.size).astype(np.float32)
        f = 400 + 1400 * (t / dur)
        carrier = np.sin(2 * np.pi * np.cumsum(f) / SR)
        gurgle = 0.55 + 0.45 * np.sin(2 * np.pi * (9 + 6 * t / dur) * t)
        x = lowpass(n, 2500) * 0.5 + carrier * 0.25
        return norm(x * gurgle, 0.42) * np.minimum(1, np.minimum(t / 0.1, (dur - t) / 0.25))
    if kind == "burp":
        d = 0.75; t = tt(d); f = 82 + 18 * np.sin(2 * np.pi * 5 * t) - 20 * t
        x = sum(np.sin(2 * np.pi * k * np.cumsum(f) / SR) / k for k in range(1, 14))
        x *= (0.6 + 0.4 * rng.standard_normal(t.size) * 0.3)
        return norm(lowpass(x.astype(np.float32), 900) * np.minimum(1, t / 0.04) * np.exp(-t / 0.4), 0.75)
    if kind == "trombone":
        out = []
        for f, d in [(233.1, 0.42), (220.0, 0.42), (207.7, 0.42), (196.0, 1.5)]:
            t = tt(d); vib = 1 + (0.012 * np.sin(2 * np.pi * 6 * t) * (t > 0.3) if d > 1 else 0)
            x = sum(np.sin(2 * np.pi * k * np.cumsum(f * vib * np.ones_like(t)) / SR) / k ** 1.1 for k in range(1, 12))
            wah = np.minimum(1, t / 0.06) * (np.exp(-t / 0.9) if d > 1 else (1 - 0.6 * t / d))
            out.append(lowpass(x.astype(np.float32), 1400) * wah)
        return norm(np.concatenate(out), 0.55)
    if kind == "thunder":
        d = 2.8; t = tt(d); n = rng.standard_normal(t.size).astype(np.float32)
        brown = np.cumsum(n); brown -= lowpass(brown, 8)
        crack = highpass(n, 1500) * np.exp(-t / 0.08)
        rumble = lowpass(brown.astype(np.float32), 300) * (np.minimum(1, t / 0.05) * np.exp(-t / 0.9)) * (1 + 0.5 * np.sin(2 * np.pi * 3 * t))
        return norm(norm(rumble) + 0.4 * crack, 0.9)
    if kind == "rain":
        t = tt(dur); n = rng.standard_normal(t.size).astype(np.float32)
        drops = (rng.random(t.size) < 0.002) * rng.standard_normal(t.size) * 3
        x = highpass(lowpass(n, 6000), 600) + highpass(drops.astype(np.float32), 2000)
        return norm(x, 0.22) * np.minimum(1, np.minimum(t / 0.5, (dur - t) / 0.4))
    raise ValueError(kind)


_pl = {}
def pluck(f, d=0.45):
    key = (round(f, 1), d)
    if key not in _pl:
        t = tt(d)
        x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * k)) / k for k in range(1, 7))
        _pl[key] = (x * np.minimum(1, t / 0.003)).astype(np.float32)
    return _pl[key]


def tuba(f, d=0.32):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)
    return (x * np.minimum(1, t / 0.015) * np.exp(-t / 0.18)).astype(np.float32)


def music(dur):
    bpm = 132; beat = 60 / bpm; out = np.zeros(int(dur * SR) + SR, np.float32)
    note = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]  # C G Am F
    melody = [72, None, 76, 79, 76, None, 74, 72, 71, None, 74, 79, 74, None, 72, 71, 72, None, 76, 81, 79, 76, 74, 72, 77, None, 76, 74, 72, None, 71, None]
    nb = int(dur / beat) + 1
    for b in range(nb):
        s0 = int(b * beat * SR); bar = (b // 4) % 4; root, chord = prog[bar]
        if b % 2 == 0:
            p = tuba(note(root if b % 4 == 0 else root + 7)) * 0.9
        else:
            p = sum(pluck(note(m)) for m in chord) * 0.28
        out[s0:s0 + p.size] += p[:max(0, out.size - s0)]
        for half in (0, 1):
            m = melody[(b * 2 + half) % len(melody)]
            if m is None: continue
            q = pluck(note(m), 0.3) * 0.33; s1 = int((b + half * 0.5) * beat * SR)
            out[s1:s1 + q.size] += q[:max(0, out.size - s1)]
    out = out[:int(dur * SR)]
    t = tt(dur); out *= np.minimum(1, np.minimum(t / 0.4, (dur - t) / 0.6))
    return out


def main():
    mixL = np.zeros(N, np.float32); mixR = np.zeros(N, np.float32)
    vf = os.path.join(P, "vo", "vo_final.wav")
    if os.path.exists(vf):
        vo = norm(read_wav(vf), 0.9); mixL[:vo.size] += vo[:N]; mixR[:vo.size] += vo[:N]
    else:
        print("no vo/vo_final.wav: mixing effects and music only")
    gains = {"music": 0.085, "buzz": 0.6, "rain": 0.7}
    pans = {"plop": -0.25, "slurp": 0.2, "burp": 0.35, "flutter": 0.3}
    for e in ev:
        k = e["type"]
        x = music(e["dur"]) if k == "music" else sfx(k, e.get("dur"))
        g = e.get("gain", gains.get(k, 0.32)); pan = e.get("pan", pans.get(k, 0.0))
        s0 = int(e["t"] * SR); x = x[:max(0, N - s0)] * g
        mixL[s0:s0 + x.size] += x * (1 - max(0, pan)); mixR[s0:s0 + x.size] += x * (1 + min(0, pan))
    st = np.stack([mixL, mixR], 1)
    st = st / max(1.0, np.abs(st).max() / 0.95)
    with wave.open(os.path.join(P, "out", "audio_mix.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    print("audio_mix.wav", round(N / SR, 2), "s,", len(ev), "events")


if __name__ == "__main__":
    main()
