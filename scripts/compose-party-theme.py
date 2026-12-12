# Source of public/audio/party-theme.m4a. Run it from a scratch folder, then:
# afconvert -f m4af -d aac -b 160000 party.wav <repo>/public/audio/party-theme.m4a
# Original 128 BPM dhol-pop track for the press-play story. Each story scene is
# two bars, so scene changes land on downbeats; the finale starts at bar 14.
import numpy as np, wave
SR = 44100; BPM = 128; BEAT = 60 / BPM; BAR = 4 * BEAT; BARS = 22
N = int(BARS * BAR * SR) + SR // 2
rng = np.random.default_rng(7)
tracks = {k: np.zeros((2, N)) for k in ('drums', 'dhol', 'bass', 'chords', 'lead', 'fx')}

def t_(dur): return np.arange(int(dur * SR)) / SR
def noise(dur): return rng.uniform(-1, 1, int(dur * SR))
def band(x, lo=20, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X, len(x))
def put(track, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); j = min(i + len(sig), N)
    if i >= N: return
    tracks[track][0, i:j] += sig[:j - i] * gain * min(1, 1 - pan)
    tracks[track][1, i:j] += sig[:j - i] * gain * min(1, 1 + pan)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def phase(freq): return 2 * np.pi * np.cumsum(freq) / SR
def saw(freq): return 2 * ((phase(freq) / (2 * np.pi)) % 1) - 1

def kick():
    t = t_(0.4); f = 46 + 110 * np.exp(-t / 0.035)
    x = np.sin(phase(f)) * np.exp(-t / 0.16)
    x[:300] += noise(300 / SR)[:300] * np.linspace(0.5, 0, 300)
    return np.tanh(x * 1.8)
def clap():
    t = t_(0.25); env = sum((t > d) * np.exp(-np.maximum(t - d, 0) / 0.012) for d in (0, 0.012, 0.026)) + (t > 0.03) * np.exp(-np.maximum(t - 0.03, 0) / 0.07)
    return band(noise(0.25), 900, 6500) * env * 0.9
def hat(open_=False):
    d = 0.22 if open_ else 0.06; t = t_(d)
    return band(noise(d), 7500, 18000) * np.exp(-t / (0.08 if open_ else 0.018))
def dagga():  # dhol bass side, with the upward bend
    t = t_(0.42); f = 66 + 34 * (1 - np.exp(-t / 0.09))
    return np.tanh((np.sin(phase(f)) + 0.4 * np.sin(phase(f * 1.6))) * np.exp(-t / 0.15) * 1.6)
def tilli(acc=1.0):  # dhol treble side
    t = t_(0.14)
    body = np.sin(2 * np.pi * 430 * t) * np.exp(-t / 0.025) + np.sin(2 * np.pi * 690 * t) * np.exp(-t / 0.018)
    return (band(noise(0.14), 1200, 5000) * np.exp(-t / 0.022) * 1.4 + body * 0.7) * acc
def crash():
    t = t_(1.8); return band(noise(1.8), 3500, 15000) * np.exp(-t / 0.5)
def riser(dur):
    t = t_(dur); r = t / dur
    return (band(noise(dur), 1500, 9000) * 0.5 + np.sin(phase(300 + 1500 * r ** 2)) * 0.25) * r ** 2.2
def bass(m, dur):
    t = t_(dur); f = np.full(len(t), hz(m))
    x = band(saw(f), 30, 420) + 0.8 * np.sin(phase(f))
    return np.tanh(x * 1.3) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.03)
def stab(notes, dur, bright=2800, side=1):
    t = t_(dur)
    x = sum(saw(np.full(len(t), hz(m) * d)) for m in notes for d in (1 - 0.004 * side, 1 + 0.003 * side))
    return band(x, 250, bright) / 6 * np.minimum(1, t / 0.008) * np.exp(-t / (dur * 0.6))
def tumbi(m, dur=0.3):
    t = t_(dur); f = hz(m) * (1 - 0.06 * np.exp(-t / 0.018))
    p = phase(f) / (2 * np.pi)
    x = np.where(p % 1 < 0.22, 1.0, -0.28) + 0.35 * np.sin(phase(f * 2))
    return band(x, 450, 5200) * np.minimum(1, t / 0.003) * np.exp(-t / 0.11)
def brass(m, dur):
    t = t_(dur); f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.8 * t) * np.minimum(1, t / 0.15))
    x = saw(f) + 0.7 * saw(f * 1.006) + 0.5 * saw(f * 0.5)
    return band(x, 200, 3400) / 2 * np.minimum(1, t / 0.025) * np.minimum(1, (dur - t) / 0.05)

K, C, H, OH = kick(), clap(), hat(), hat(True)
# D  A  Bm  G, one chord per bar
CHORDS = [([62, 66, 69], 38), ([61, 64, 69], 33), ([62, 66, 71], 35), ([62, 67, 71], 31)]
# two-bar hooks on eighth notes (0 = rest)
HOOK_A = [74, 0, 78, 81, 0, 81, 83, 81,   79, 78, 76, 0, 76, 78, 76, 73]
HOOK_B = [78, 0, 78, 81, 83, 0, 86, 83,   81, 0, 79, 78, 79, 81, 83, 0]
SWING = BEAT / 12

def eighth(bar, i): return bar * BAR + i * BEAT / 2 + (SWING if i % 2 else 0)
kicks = []
for bar in range(BARS):
    at = bar * BAR; chord, root = CHORDS[bar % 4]
    intro = bar < 2; mehndi = bar in (6, 7); club = bar in (8, 9); haldi = bar in (10, 11)
    wedding = bar in (12, 13); finale = bar >= 14
    # kick and claps
    beats = [] if bar == 0 else [0, 2] if mehndi else [0, 1, 2, 3]
    for b in beats: put('drums', K, at + b * BEAT, 0.95); kicks.append(at + b * BEAT)
    for b in (1, 3): put('drums', C, at + b * BEAT, 0.55 if intro else 0.7)
    if haldi or finale:
        for b in (1, 3): put('drums', C, at + b * BEAT + BEAT / 4, 0.25, 0.3)
    # hats
    for i in range(16):
        put('drums', H, at + i * BEAT / 4, (0.22 if i % 4 == 2 else 0.11) * (0.6 if intro else 1), 0.35 if i % 2 else -0.35)
    if (club or finale or bar in (2, 3, 4, 5)):
        for b in range(4): put('drums', OH, at + (b + 0.5) * BEAT, 0.2, 0.2)
    # dhol chaal
    if not intro and not club:
        soft = 0.55 if mehndi else 1.0
        for i in (0, 3, 6): put('dhol', dagga(), eighth(bar, i), 0.55 * soft)
        for i, acc in ((0, 1), (2, .8), (3, .55), (4, .9), (6, 1), (7, .5)): put('dhol', tilli(acc), eighth(bar, i), 0.42 * soft, -0.15)
    # bass on the off-beats, chord stabs
    if not intro:
        for b in range(4):
            put('bass', bass(root + (12 if club and b % 2 else 0), BEAT * 0.45), at + b * BEAT + BEAT / 2, 0.5)
        if haldi or wedding or finale: put('bass', bass(root, BEAT * 0.4), at, 0.35)
    pattern = [0, 1, 2, 3] if intro else [0.5, 1.5, 2.5, 3.5]
    for b in pattern:
        level = 0.16 if bar == 0 else 0.22 if intro else 0.3 if club else 0.2 if mehndi else 0.24
        bright = 1400 if bar == 0 else 2200 if bar == 1 else 4200 if club else 2900
        put('chords', stab(chord, BEAT * (0.9 if intro else 0.42), bright, 1), at + b * BEAT, level, -0.45)
        put('chords', stab([m + 12 for m in chord], BEAT * (0.9 if intro else 0.42), bright, -1), at + b * BEAT, level * 0.55, 0.45)
    # hook
    hook = (HOOK_A if (bar // 2) % 2 == 0 else HOOK_B)[(bar % 2) * 8:(bar % 2) * 8 + 8]
    for i, m in enumerate(hook):
        if not m: continue
        if wedding or (finale and bar >= 18):
            put('lead', brass(m, BEAT * 0.48), eighth(bar, i), 0.3, 0.1)
            put('lead', tumbi(m + 12, 0.2), eighth(bar, i), 0.12, -0.3)
        elif club:
            put('lead', tumbi(m - 12, 0.25), eighth(bar, i), 0.2, 0.25)
        else:
            put('lead', tumbi(m), eighth(bar, i), 0.14 if bar == 0 else 0.34, 0.12)
            put('lead', tumbi(m), eighth(bar, i) + BEAT * 0.75, 0.06, -0.5)  # echo

# builds into the drops, crashes on them
for bar in (1, 5, 13):
    put('fx', riser(BAR), bar * BAR, 0.45)
    for i in range(8):
        put('drums', C, bar * BAR + 2 * BEAT + i * BEAT / 4, 0.18 + 0.07 * i)
for bar in (2, 6, 8, 10, 12, 14, 18):
    put('fx', crash(), bar * BAR, 0.32 if bar in (2, 14) else 0.2)
    put('drums', K, bar * BAR, 0.5)

# pump the bass and chords under each kick
duck = np.ones(N); t = t_(0.22); shape = 1 - 0.65 * np.exp(-t / 0.07)
for k in kicks:
    i = int(k * SR); j = min(i + len(shape), N); duck[i:j] = np.minimum(duck[i:j], shape[:j - i])
tracks['bass'] *= duck; tracks['chords'] *= duck

mix = sum(tracks.values())[:, :int(BARS * BAR * SR)]
mix = np.tanh(mix * 0.85)
mix *= 0.93 / np.abs(mix).max()
mix[:, -800:] *= np.linspace(1, 0, 800)
for bar in range(0, BARS, 2):
    seg = mix[:, int(bar * BAR * SR):int((bar + 2) * BAR * SR)]
    print(f'bars {bar:2d}-{bar+1:2d}  rms {20*np.log10(np.sqrt((seg**2).mean())):6.1f} dB  peak {np.abs(seg).max():.2f}')
with wave.open('party.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype('<i2').tobytes())
