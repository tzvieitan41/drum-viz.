"""Song-like test material: real human drumming from E-GMD (Google, CC BY 4.0) with an accompaniment
generated here (bass, chords, plucked guitar, a singing-like voice), mixed at random levels, so the app's
whole path (drum separation, then hit detection) can be measured the way users meet it.

Usage: python3 egmd_songs.py OUT_DIR --split test --n 60 --seed 3 [--max-dur 30]
Writes NAME.wav (44.1 kHz stereo, 16-bit) and NAME.json (labels as in egmd_fetch.py, plus the mix settings).
Nothing here comes from a copyrighted recording; the accompaniment is synthesised from scratch.
"""
import argparse, csv, io, json, os, random, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, butter, resample_poly

sys.path.insert(0, os.path.dirname(__file__))
from egmd_fetch import open_archive, read_midi_notes, NOTE_CLASS, audio_onsets, best_shift

SR = 44100


def load_wav(raw):
    sr, x = wavfile.read(io.BytesIO(raw))
    if x.dtype == np.int16:
        x = x.astype(np.float32) / 32768
    elif x.dtype == np.int32:
        x = x.astype(np.float32) / 2147483648
    else:
        x = x.astype(np.float32)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0).astype(np.float32)
    return x[:, :2]


def env_adsr(n, a, d, s, r, sr=SR):
    e = np.full(n, s, np.float32)
    na, nd, nr = int(a * sr), int(d * sr), int(r * sr)
    na = min(na, n); e[:na] = np.linspace(0, 1, na, endpoint=False)
    nd = min(nd, n - na); e[na:na + nd] = np.linspace(1, s, nd, endpoint=False)
    if nr and n > nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def saw(f, n, rnd, harm=12):
    t = np.arange(n) / SR
    ph = rnd.random() * 6.28
    return sum(np.sin(2 * np.pi * f * k * t + ph * k) / k for k in range(1, harm + 1) if f * k < 9000)


def karplus(f, n, rnd, damp=0.996):
    p = max(2, int(SR / f)); buf = rnd.uniform(-1, 1, p).astype(np.float32)
    out = np.zeros(n, np.float32)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out


def voice(f0, n, rnd, vowel):
    """Singing-like tone: buzzy source with vibrato through three vowel formants."""
    t = np.arange(n) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * (5 + rnd.random()) * t) * np.minimum(1, t / 0.3)
    ph = 2 * np.pi * np.cumsum(f0 * vib) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 30) if f0 * k < 8000)
    y = np.zeros(n)
    for fc, bw in vowel:
        b, a = butter(2, [max(50, fc - bw) / (SR / 2), min(SR / 2 - 100, fc + bw) / (SR / 2)], 'band')
        y += lfilter(b, a, src)
    return y * env_adsr(n, 0.04, 0.1, 0.8, 0.08)


VOWELS = [[(700, 130), (1220, 150), (2600, 200)], [(300, 80), (2300, 200), (3000, 250)],
          [(500, 100), (900, 120), (2400, 200)], [(400, 90), (2000, 180), (2550, 200)]]


def accompaniment(n, bpm, rnd):
    """Bass, chords, plucked guitar and voice in one key; each part present or not at random."""
    beat = 60 / max(60, min(200, bpm))
    root = 40 + rnd.randint(0, 11)                      # MIDI note of the key
    prog = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [9, 12, 16]]; rnd.shuffle(prog)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    L = np.zeros(n, np.float32); R = np.zeros(n, np.float32)
    def add(sig, start, pan, gain):
        s = int(start * SR); e = min(n, s + len(sig))
        if s >= n or e <= s:
            return
        L[s:e] += sig[:e - s] * gain * (1 - pan); R[s:e] += sig[:e - s] * gain * (1 + pan)
    parts = {k: bool(rnd.random() < p) for k, p in [('bass', 0.9), ('pad', 0.7), ('pluck', 0.6), ('voice', 0.7)]}
    t, bar = 0.0, 0
    while t < n / SR:
        ch = prog[bar % 4]
        if parts['bass']:
            step = beat / 2 if rnd.random() < 0.5 else beat          # eighths or quarters
            for q in range(int(round(4 * beat / step))):
                m = root - 12 + ch[0] + (12 if rnd.random() < 0.15 else 0)
                k = int(step * 0.9 * SR)
                add(saw(hz(m), k, rnd, 8) * env_adsr(k, 0.005, 0.08, 0.7, 0.03), t + q * step, 0, 0.35)
        if parts['pad']:
            k = int(4 * beat * SR)
            sig = sum(saw(hz(root + 12 + c), k, rnd, 5) for c in ch) * env_adsr(k, 0.25, 0.5, 0.6, 0.3)
            add(sig, t, rnd.uniform(-0.4, 0.4), 0.07)
        if parts['pluck']:
            for q in range(8):
                if rnd.random() < 0.75:
                    m = root + 12 + ch[q % 3] + (12 if q % 4 == 3 else 0)
                    k = int(beat * 0.9 * SR)
                    add(karplus(hz(m), k, rnd) * 0.5, t + q * beat / 2, rnd.uniform(-0.6, 0.6), 0.5)
        if parts['voice'] and rnd.random() < 0.8:
            q = 0.0
            while q < 4 * beat - 0.2:
                d = beat * [0.5, 1, 1, 1.5, 2][rnd.randint(0, 5)]
                m = root + 12 + [0, 2, 4, 5, 7, 9, 12][rnd.randint(0, 7)]
                k = int(min(d, 4 * beat - q) * SR)
                add(voice(hz(m), k, rnd, VOWELS[rnd.randint(0, len(VOWELS))]), t + q, 0, 0.12)
                q += d + (beat * 0.5 if rnd.random() < 0.2 else 0)
        t += 4 * beat; bar += 1
    return np.stack([L, R], 1), parts


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('--split', default='test'); ap.add_argument('--n', type=int, default=60)
    ap.add_argument('--seed', type=int, default=3); ap.add_argument('--max-dur', type=float, default=30)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    z = open_archive(); names = z.namelist()
    csv_name = next(n for n in names if n.endswith('.csv'))
    prefix = csv_name.rsplit('/', 1)[0] + '/' if '/' in csv_name else ''
    rows = list(csv.DictReader(io.StringIO(z.read(csv_name).decode('utf-8'))))
    # whole grooves ("beat"), not fills: that is what songs are mostly made of; spread over kits
    pool = [r for r in rows if r['split'] == a.split and r['beat_type'] == 'beat' and 8 <= float(r['duration'] or 0) <= a.max_dur]
    rnd = random.Random(a.seed); nrnd = np.random.RandomState(a.seed)
    by_kit = {}
    for r in pool:
        by_kit.setdefault(r['kit_name'], []).append(r)
    for v in by_kit.values():
        rnd.shuffle(v)
    kits = sorted(by_kit); rnd.shuffle(kits); chosen = []
    while len(chosen) < a.n and any(by_kit.values()):
        for k in kits:
            if by_kit[k] and len(chosen) < a.n:
                chosen.append(by_kit[k].pop())
    print(f'{len(pool)} grooves in {len(kits)} kits; making {len(chosen)} songs', flush=True)
    for i, r in enumerate(chosen):
        name = f'song-{a.split}-{i:03d}'
        try:
            notes = read_midi_notes(z.read(prefix + r['midi_filename']))
            d = load_wav(z.read(prefix + r['audio_filename']))
        except Exception as e:
            print('skip', r['audio_filename'], repr(e)[:150], flush=True); continue
        labels = [[round(t, 4), NOTE_CLASS[n], round(v / 127, 3)] for t, n, v in notes if n in NOTE_CLASS]
        mono22 = resample_poly(d.mean(1), 1, 2).astype(np.float32)
        shift = best_shift(labels, audio_onsets(mono22))
        if shift:
            labels = [[round(t + shift, 4), c, v] for t, c, v in labels if t + shift >= 0]
        acc, parts = accompaniment(len(d), float(r['bpm'] or 120), nrnd)
        rms = lambda s: float(np.sqrt((s ** 2).mean()) + 1e-9)
        ratio = float(rnd.uniform(0.6, 2.0))           # accompaniment loudness relative to the drums
        mix = d + acc * (rms(d) / rms(acc) * ratio)
        mix *= 0.89 / max(1e-6, np.abs(mix).max())
        wavfile.write(os.path.join(a.out, name + '.wav'), SR, (mix * 32767).astype(np.int16))
        json.dump({'labels': labels, 'kit': r['kit_name'], 'style': r['style'], 'bpm': r['bpm'], 'source': r['audio_filename'],
                   'shift': shift, 'accRatio': round(ratio, 2), 'parts': parts, 'duration': len(d) / SR},
                  open(os.path.join(a.out, name + '.json'), 'w'))
        if i % 10 == 0:
            print(f'{i + 1}/{len(chosen)} {r["kit_name"]} {r["style"]} acc x{ratio:.2f} {parts}', flush=True)
    print('done', flush=True)


if __name__ == '__main__':
    main()
