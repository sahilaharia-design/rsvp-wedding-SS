# Source of public/audio/wedding-dhol.m4a. Run it from a scratch folder, then:
# afconvert -f m4af -d aac -b 160000 wedding.wav <repo>/public/audio/wedding-dhol.m4a
# Original Indian wedding track for the press-play story: dhol, nagada, tasha,
# chimta, ghungroo, shehnai and tumbi. No western drum kit and no chords.
# 128 BPM; each story scene is two bars; the finale starts at bar 14.
import numpy as np, wave
SR = 44100; BPM = 128; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 22
N = int(BARS * BAR * SR); TAIL = SR * 2
rng = np.random.default_rng(11)
BUS = {k: np.zeros((2, N + TAIL)) for k in ('dhol', 'nagada', 'metal', 'shehnai', 'tumbi', 'flute', 'drone', 'bass')}
SEND = {'dhol': .16, 'nagada': .28, 'metal': .12, 'shehnai': .3, 'tumbi': .18, 'flute': .35, 'drone': .25, 'bass': 0}

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def shape(x, lo=20, hi=20000, peaks=()):
    n = len(x) + 2048
    X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    for f0, bw, amp in peaks: g = g * (1 + amp / (1 + ((f - f0) / bw) ** 2))
    return np.fft.irfft(X * g, n)[:len(x)]
def norm(x, peak=1.0): return x * peak / (np.abs(x).max() + 1e-9)
def put(bus, sig, at, gain=1.0, pan=0.0):
    i = max(0, int(at * SR)); j = min(i + len(sig), N + TAIL)
    if i >= N: return
    BUS[bus][0, i:j] += sig[:j - i] * gain * min(1, 1 - pan)
    BUS[bus][1, i:j] += sig[:j - i] * gain * min(1, 1 + pan)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def phase(f): return 2 * np.pi * np.cumsum(f) / SR
def membrane(f, modes):
    t = t_(len(f) / SR)
    return sum(a * np.sin(phase(f * r)) * np.exp(-t / d) for r, a, d in modes)
def attack(d, lo, hi, decay): return norm(shape(noise(d), lo, hi)) * np.exp(-t_(d) / decay)

# ── Percussion ───────────────────────────────────────────────────────────────
def dagga(bend=0.22):
    t = t_(0.6); f = 70 * (1 + 0.55 * np.exp(-t / 0.022)) * (1 + bend * (1 - np.exp(-t / 0.13)))
    x = membrane(f, [(1, 1, .24), (1.59, .42, .13), (2.14, .24, .08), (2.65, .14, .05)])
    x += 0.5 * attack(0.6, 90, 2200, 0.008)
    return norm(np.tanh(x * 2.2))
def tilli(ring=0.03, pitch=1.0):
    t = t_(0.25); f = np.full(len(t), 340.0 * pitch)
    body = membrane(f, [(1, .7, ring), (1.56, .6, ring * .8), (2.11, .45, ring * .6), (2.72, .3, ring * .45)])
    return norm(np.tanh((body + 1.1 * attack(0.25, 1800, 8500, 0.009)) * 1.7))
def nagada(pitch=1.0):
    t = t_(0.8); f = 128 * pitch * (1 + 0.12 * np.exp(-t / 0.03))
    x = membrane(f, [(1, 1, .3), (1.5, .6, .22), (2.0, .4, .16), (2.44, .28, .12), (3.5, .15, .07)])
    return norm(np.tanh((x + 0.9 * attack(0.8, 700, 4500, 0.014)) * 1.6))
def tasha():
    t = t_(0.09)
    return norm(attack(0.09, 2600, 9500, 0.022) + 0.4 * np.sin(2 * np.pi * 880 * t) * np.exp(-t / 0.012))
def chimta():
    t = t_(0.22)
    x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (2830, 4170, 5630, 7410, 9020))
    return norm((x * 0.3 + attack(0.22, 6500, 16000, 0.05)) * np.exp(-t / 0.07))
def ghungroo():
    x = np.zeros(int(0.16 * SR))
    for _ in range(14):
        i = rng.integers(0, int(0.04 * SR)); t = t_(0.11)
        s = np.sin(2 * np.pi * rng.uniform(4200, 9500) * t) * np.exp(-t / 0.025)
        x[i:i + len(s)] += s[:len(x) - i] * rng.uniform(.3, 1)
    return norm(x)

DAGGA = [dagga(b) for b in (0.2, 0.27, 0.16)]
TILLI = [tilli(0.03, p) for p in (1.0, 1.02, 0.98)]
NA = tilli(0.085, 1.22)
NAGADA = [nagada(1.0), nagada(1.34)]
TASHA = [tasha() for _ in range(4)]
CHIMTA, GHUNGROO = chimta(), ghungroo()

# ── Melody instruments ───────────────────────────────────────────────────────
def curve(notes, glide):
    """notes = [(midi or 0, beats)] -> pitch curve with meend, loudness envelope."""
    total = sum(b for _, b in notes) * BEAT
    n = int(total * SR); pitch = np.zeros(n); env = np.zeros(n); age = np.zeros(n)
    at = 0.0; last = next(m for m, _ in notes if m)
    for m, b in notes:
        i, j = int(at * SR), int((at + b * BEAT) * SR); d = (j - i) / SR; t = t_(d)[:j - i]
        if m:
            start = last if abs(last - m) <= 5 else m - 2
            pitch[i:j] = m + (start - m) * np.exp(-t / glide)
            if d > BEAT * 0.9: pitch[i:j] += 2 * np.exp(-((t - 0.11) / 0.022) ** 2)  # grace-note flick
            env[i:j] = np.minimum(1, t / 0.02) * (1 - 0.35 * np.exp(-((d - t) / 0.025) ** 2))
            age[i:j] = t; last = m
        else:
            pitch[i:j] = last
        at += b * BEAT
    return pitch, env, age

def shehnai(notes, detune=0.0, vib=5.6):
    pitch, env, age = curve(notes, 0.035)
    depth = 0.18 + 0.32 * np.clip((age - 0.18) / 0.35, 0, 1)  # semitones
    f = hz(pitch + detune + depth * np.sin(phase(np.full(len(pitch), vib))))
    p = phase(f)
    x = sum(np.sin(k * p) / k ** 0.65 * (k * f < 15000) for k in range(1, 19))
    x += 0.12 * noise(len(f) / SR)
    x = shape(x, 420, 5200, [(1150, 260, 3.5), (2700, 450, 2.6)])
    return norm(np.tanh(norm(x) * 1.4)) * env

def bansuri(notes):
    pitch, env, age = curve(notes, 0.05)
    f = hz(pitch + 0.22 * np.clip(age / 0.3, 0, 1) * np.sin(phase(np.full(len(pitch), 5.0))))
    p = phase(f)
    breath = norm(shape(noise(len(f) / SR), 1200, 6000))
    return (np.sin(p) + 0.28 * np.sin(2 * p) + 0.08 * np.sin(3 * p) + 0.09 * breath) / 1.4 * env

def tumbi(m, dur=0.28):
    t = t_(dur); f = hz(m) * (1 - 0.07 * np.exp(-t / 0.016)) * (1 + 0.012 * np.exp(-t / 0.08))
    p = phase(f)
    x = sum(np.sin(k * p) * abs(np.sin(np.pi * k * 0.2)) / k ** 0.5 for k in range(1, 16))
    x = shape(x, 500, 7000, [(2100, 500, 1.8)])
    return norm(x) * np.minimum(1, t / 0.002) * np.exp(-t / 0.085)

# ── Arrangement ──────────────────────────────────────────────────────────────
def pos(bar, eighth):  # bhangra swing: the off-eighth falls late
    return bar * BAR + (eighth // 2) * BEAT + (eighth % 2) * BEAT * 0.64
def jitter(): return rng.uniform(-0.004, 0.004)

def chaal(bar, level=1.0, variant=0):
    for e, g in ((0, 1.0), (6, .85)) + (((3, .6),) if variant else ()):
        put('dhol', DAGGA[e % 3], pos(bar, e) + jitter(), 0.85 * g * level)
    for e, g in ((0, .9), (2, .75), (3, .6), (5, .85), (6, .8), (7, .65)):
        put('dhol', TILLI[(bar + e) % 3], pos(bar, e) + jitter(), 0.46 * g * level, -0.12)
    for e in (1, 4):  # ghost taps keep it rolling
        put('dhol', TILLI[e % 3], pos(bar, e) + jitter(), 0.16 * level, -0.12)

def fill(bar, level=1.0):  # last two beats: tilli roll over dagga
    for i in range(8):
        put('dhol', TILLI[i % 3], bar * BAR + 2 * BEAT + i * BEAT / 4, (0.2 + 0.06 * i) * level, 0.1)
    for e in (4, 5.5, 7):
        put('dhol', DAGGA[1], bar * BAR + e * BEAT / 2, 0.7 * level)

def roll(start, beats, level):  # nagada roll that speeds up and swells
    at = 0.0; i = 0
    while at < beats * BEAT:
        r = at / (beats * BEAT)
        put('nagada', NAGADA[i % 2], start + at, level * (0.25 + 0.75 * r), -0.25 if i % 2 else 0.25)
        at += BEAT * (0.5 - 0.375 * r); i += 1

def play_phrase(bar, notes, level=1.0):
    a = shehnai(notes); b = shehnai(notes, 0.09, 5.1)
    put('shehnai', a, bar * BAR, 0.34 * level, -0.18)
    put('shehnai', b, bar * BAR + 0.012, 0.2 * level, 0.32)

D5, E5, Fs, G5, A5, B5, C6, D6, E6 = 74, 76, 78, 79, 81, 83, 84, 86, 88
CALL = [(Fs, .5), (A5, 2.5), (B5, .5), (C6, .5), (D6, 3), (0, 1)]
HOOK = [(A5, 1), (B5, .5), (A5, .5), (G5, .5), (Fs, .5), (G5, .5), (A5, .5),
        (D6, 1.5), (C6, .5), (B5, .5), (A5, .5), (A5, 1)]
ANSWER = [(Fs, .5), (G5, .5), (A5, 1), (A5, .5), (G5, .5), (Fs, .5), (E5, .5),
          (D5, .5), (Fs, .5), (A5, .5), (G5, .5), (Fs, .5), (E5, .5), (D5, 1)]
SOAR = [(D6, 1), (D6, .5), (E6, .5), (D6, .5), (C6, .5), (B5, .5), (C6, .5),
        (D6, 1.5), (C6, .5), (B5, .5), (A5, .5), (B5, 1)]
TIHAI = [(Fs, .5), (G5, .5), (A5, 1), (Fs, .5), (G5, .5), (A5, 1),
         (Fs, .5), (G5, .5), (A5, .5), (B5, .5), (D6, 2)]
TUMBI = [D5, D5, A5, D5, C6, A5, G5, A5]
TUMBI2 = [D6, A5, D6, C6, A5, G5, Fs, A5]

# bars 0-1: shehnai calls, nagada answers
play_phrase(0, CALL, 1.0)
for b, g in ((0, 1.0), (4, .8)): put('nagada', NAGADA[0], pos(0, b), 0.75 * g)
roll(1 * BAR + BEAT, 3, 0.75)

for bar in range(2, BARS):
    pair = bar // 2; second = bar % 2 == 1
    mehndi = pair == 3; club = pair == 4; wedding = pair == 6; finale = pair >= 7
    last_of_pair = second
    if mehndi:  # lighter, hand-clap-sized dholak feel
        for e, g in ((0, .8), (3, .45), (6, .6)): put('dhol', DAGGA[2], pos(bar, e), 0.55 * g)
        for e, g in ((2, .7), (4, .5), (5, .7), (7, .5)): put('dhol', NA, pos(bar, e) + jitter(), 0.22 * g, -0.1)
        for e in range(8): put('metal', GHUNGROO, pos(bar, e), 0.16 if e % 2 == 0 else 0.1, 0.35)
    elif club:  # electric dhol: every beat, deep bass under it
        for b in range(4):
            put('dhol', DAGGA[0], bar * BAR + b * BEAT, 0.9)
            t = t_(BEAT * 0.45); f = hz(38 if b < 2 or not second else 36)
            sub = np.tanh((np.sin(2 * np.pi * f * t) + 0.35 * np.sign(np.sin(2 * np.pi * f * 2 * t))) * 1.8)
            put('bass', shape(sub, 30, 650) * np.minimum(1, t / 0.006) * np.minimum(1, (BEAT * 0.45 - t) / 0.03), bar * BAR + b * BEAT + BEAT / 2, 0.42)
        for e in (1, 2, 3, 5, 6, 7): put('dhol', TILLI[e % 3], pos(bar, e), 0.34 if e % 2 else 0.46, 0.15)
        for e in range(8): put('metal', CHIMTA, pos(bar, e), 0.13 if e % 2 else 0.07, -0.4)
    else:
        chaal(bar, 1.0, variant=second or finale)
        for e in (2, 6): put('metal', CHIMTA, pos(bar, e), 0.17, 0.4)
        for e in (1, 3, 5, 7): put('metal', CHIMTA, pos(bar, e), 0.07, 0.4)
        for e in (0, 4): put('nagada', NAGADA[0], pos(bar, e), 0.34 if finale or wedding else 0.22, 0.2)
    if wedding or finale:  # baraat: tasha chatter on top
        for i in range(16):
            put('metal', TASHA[i % 4], bar * BAR + i * BEAT / 4 + jitter() / 2, 0.2 if i % 4 == 0 else 0.11, -0.3 if i % 2 else 0.3)
    if last_of_pair and bar != BARS - 1: fill(bar, 0.6 if mehndi else 1.0)
    # tumbi riff
    if pair in (2, 3, 4) or (finale and pair % 2 == 1):
        riff = TUMBI2 if second else TUMBI
        for e, m in enumerate(riff):
            put('tumbi', tumbi(m), pos(bar, e), (0.34 if pair == 2 else 0.22 if mehndi else 0.3), 0.18)

# melody, two bars at a time
play_phrase(2, HOOK); play_phrase(4, ANSWER, 0.85)
put('flute', bansuri(ANSWER), 6 * BAR, 0.34, -0.1)
play_phrase(10, HOOK); play_phrase(12, SOAR, 1.05)
play_phrase(14, HOOK, 1.05); play_phrase(16, ANSWER, 1.05); play_phrase(18, SOAR, 1.05); play_phrase(20, TIHAI, 1.1)

for bar in (2, 8, 12, 14):  # big downbeats
    put('nagada', NAGADA[0], bar * BAR, 0.8); put('metal', CHIMTA, bar * BAR, 0.3)
for bar in (7, 11):
    roll(bar * BAR + 2 * BEAT, 2, 0.5)
roll(13 * BAR + 2 * BEAT, 2, 0.7)

# drone on Sa and Pa
t = t_(BARS * BAR)
drone = sum(np.sin(2 * np.pi * hz(m) * k * t * d) / k for m in (50, 57) for k in range(1, 10) for d in (0.999, 1.001))
put('drone', norm(shape(drone, 140, 2400, [(900, 250, 2)])) * np.minimum(1, t / 0.6), 0, 0.06)

# ── Mix: an open-air echo, gentle saturation ─────────────────────────────────
def convolve(x, ir):
    n = len(x) + len(ir)
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)]
ir_t = t_(1.1)
IR = [shape(noise(1.1), 250, 6000) * np.exp(-ir_t / 0.26) * np.minimum(1, ir_t / 0.012) for _ in range(2)]
IR = [h / np.sqrt((h ** 2).sum()) for h in IR]
dry = sum(BUS.values())
wet = np.stack([convolve(sum(BUS[k][c] * SEND[k] for k in BUS), IR[c]) for c in range(2)])
mix = (dry + wet * 0.8)[:, :N]
mix = np.stack([shape(mix[c], 34, 16000, [(3200, 1500, 0.35)]) for c in range(2)])
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.3) * 1.15)
mix *= 0.93 / np.abs(mix).max()
mix[:, :200] *= np.linspace(0, 1, 200); mix[:, -1500:] *= np.linspace(1, 0, 1500)
for bar in range(0, BARS, 2):
    seg = mix[:, int(bar * BAR * SR):int((bar + 2) * BAR * SR)]
    solo = {k: np.sqrt((v[:, int(bar * BAR * SR):int((bar + 2) * BAR * SR)] ** 2).mean()) for k, v in BUS.items()}
    top = sorted(solo, key=solo.get, reverse=True)[:4]
    print(f'bars {bar:2d}-{bar+1:2d} rms {20*np.log10(np.sqrt((seg**2).mean())):6.1f} dB  ' + ' '.join(f'{k}:{20*np.log10(solo[k]+1e-9):.0f}' for k in top))
with wave.open('wedding.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype('<i2').tobytes())
