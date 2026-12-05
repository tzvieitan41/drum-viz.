"""Fetches a sample of the Expanded Groove MIDI Dataset (E-GMD, Google, CC BY 4.0) for the accuracy benchmark.

E-GMD: 444 hours of human drum performances recorded on 43 kits (Roland TD-17), each with the MIDI of
what was played, aligned within 2 ms. https://magenta.tensorflow.org/datasets/e-gmd
The whole archive is 96 GB, so only the chosen files are read out of it with HTTP range requests.

Usage: python3 egmd_fetch.py OUT_DIR --split test --n 240 --seed 1 [--max-dur 45]
Writes for every chosen performance:
  NAME.f32   mono float32 at 22050 Hz (what the app's detector reads)
  NAME.json  {"labels": [[time_s, class, velocity_0_1], ...], "kit":..., "style":..., "bpm":..., "source":...}
Classes: 0 kick, 1 snare, 2 hi-hat closed, 3 hi-hat open, 4 high tom, 5 mid tom, 6 floor tom, 7 ride, 8 crash.
Hi-hat pedal notes (44) are left out: they are played with the foot and barely sound.
"""
import argparse, csv, io, json, os, random, struct, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

URLS = ['https://storage.googleapis.com/magentadata/datasets/e-gmd/v1.0.0/e-gmd-v1.0.0.zip',
        'https://zenodo.org/records/4300943/files/e-gmd-v1.0.0.zip?download=1']

# Roland TD-17 / General MIDI drum notes -> the app's 9 classes (same grouping as the E-GMD paper)
NOTE_CLASS = {36: 0, 35: 0,
              38: 1, 40: 1, 37: 1,
              42: 2, 22: 2,
              46: 3, 26: 3,
              48: 4, 50: 4,
              45: 5, 47: 5,
              43: 6, 58: 6, 41: 6,
              51: 7, 59: 7, 53: 7,
              49: 8, 55: 8, 57: 8, 52: 8}


def read_midi_notes(data):
    """Minimal standard-MIDI-file reader: returns [(time_s, note, velocity)] for note-on events,
    following the tempo map (tempo changes on any track)."""
    if data[:4] != b'MThd':
        raise ValueError('not a MIDI file')
    hl = struct.unpack('>I', data[4:8])[0]
    fmt, ntrk, div = struct.unpack('>HHH', data[8:14])
    if div & 0x8000:
        raise ValueError('SMPTE time division not supported')
    pos = 8 + hl
    events, tempos = [], [(0, 500000)]
    for _ in range(ntrk):
        if data[pos:pos + 4] != b'MTrk':
            break
        ln = struct.unpack('>I', data[pos + 4:pos + 8])[0]
        p, end, tick, status = pos + 8, pos + 8 + ln, 0, 0
        while p < end:
            v = 0
            while True:
                b = data[p]; p += 1; v = (v << 7) | (b & 0x7F)
                if b < 0x80:
                    break
            tick += v
            b = data[p]
            if b == 0xFF:
                typ = data[p + 1]; p += 2; l = 0
                while True:
                    c = data[p]; p += 1; l = (l << 7) | (c & 0x7F)
                    if c < 0x80:
                        break
                if typ == 0x51 and l == 3:
                    tempos.append((tick, int.from_bytes(data[p:p + 3], 'big')))
                p += l
                continue
            if b in (0xF0, 0xF7):
                p += 1; l = 0
                while True:
                    c = data[p]; p += 1; l = (l << 7) | (c & 0x7F)
                    if c < 0x80:
                        break
                p += l
                continue
            if b & 0x80:
                status = b; p += 1
            hi = status & 0xF0
            if hi in (0xC0, 0xD0):
                p += 1
                continue
            d1, d2 = data[p], data[p + 1]; p += 2
            if hi == 0x90 and d2 > 0:
                events.append((tick, d1, d2))
        pos = end
    tempos.sort(key=lambda tv: tv[0])   # stable: a tempo set at tick 0 comes after (and replaces) the default

    def tick_to_s(t):
        s, last_tick, last_tempo = 0.0, 0, 500000
        for tt, tempo in tempos:
            if tt > t:
                break
            s += (tt - last_tick) * last_tempo / (div * 1e6)
            last_tick, last_tempo = tt, tempo
        return s + (t - last_tick) * last_tempo / (div * 1e6)
    return [(tick_to_s(t), n, v) for t, n, v in sorted(events)]


def audio_onsets(x, sr=22050):
    """Attack times straight from the audio (rises in 5 ms energy), independent of the app's detector."""
    hop = 110
    n = len(x) // hop
    e = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    le = np.log(e + 1e-4)
    rise = np.maximum(0, le[2:] - le[:-2])
    thr = max(0.5, np.percentile(rise, 90))
    out, last = [], -1
    for i in range(1, len(rise) - 1):
        if rise[i] > thr and rise[i] >= rise[i - 1] and rise[i] >= rise[i + 1] and i - last > 8:
            out.append((i + 1) * hop / sr)
            last = i
    return np.array(out)


def best_shift(labels, onsets):
    """Some E-GMD files start slightly late compared with their MIDI. Find the constant shift (±80 ms) that
    lines the notes up with the attacks heard in the audio; keep 0 unless the shift is clearly better."""
    if len(onsets) < 4 or not labels:
        return 0.0
    tt = np.unique(np.round([l[0] for l in labels], 3))
    def score(s):
        d = np.abs(onsets[None, :] - (tt[:, None] + s)).min(axis=1)
        return int((d < 0.008).sum())
    shifts = np.arange(-0.08, 0.0805, 0.001)
    sc = np.array([score(s) for s in shifts])
    b = int(sc.argmax())
    return float(round(shifts[b], 3)) if sc[b] >= 5 and sc[b] > 1.2 * score(0.0) else 0.0


def to_mono_22050(raw):
    sr, x = wavfile.read(io.BytesIO(raw))
    if x.dtype == np.int16:
        x = x.astype(np.float32) / 32768
    elif x.dtype == np.int32:
        x = x.astype(np.float32) / 2147483648
    elif x.dtype == np.uint8:
        x = (x.astype(np.float32) - 128) / 128
    else:
        x = x.astype(np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr == 44100:
        x = resample_poly(x, 1, 2)
    elif sr != 22050:
        x = resample_poly(x, 22050, sr)
    return x.astype(np.float32)


def open_archive():
    from remotezip import RemoteZip
    last = None
    for u in URLS:
        try:
            z = RemoteZip(u)
            print('archive:', u, len(z.namelist()), 'entries', flush=True)
            return z
        except Exception as e:  # try the next mirror
            last = e
            print('mirror failed:', u, repr(e)[:200], flush=True)
    raise SystemExit(f'no mirror worked: {last!r}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--split', default='test')
    ap.add_argument('--n', type=int, default=240)
    ap.add_argument('--seed', type=int, default=1)
    ap.add_argument('--max-dur', type=float, default=45)
    ap.add_argument('--i16', action='store_true', help='write NAME.i16 (16-bit) instead of NAME.f32, half the size')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    z = open_archive()
    names = z.namelist()
    csv_name = next(n for n in names if n.endswith('.csv'))
    prefix = csv_name.rsplit('/', 1)[0] + '/' if '/' in csv_name else ''
    rows = list(csv.DictReader(io.StringIO(z.read(csv_name).decode('utf-8'))))
    print('columns:', list(rows[0].keys()), 'rows:', len(rows), flush=True)
    col = lambda *keys: next(k for k in rows[0] if all(s in k.lower() for s in keys))
    c_split, c_audio, c_midi, c_kit = col('split'), col('audio'), col('midi'), col('kit')
    c_dur = col('duration')
    c_style = next((k for k in rows[0] if 'style' in k.lower()), None)
    c_bpm = next((k for k in rows[0] if 'bpm' in k.lower()), None)
    pool = [r for r in rows if r[c_split] == a.split and r[c_audio] and 4 <= float(r[c_dur] or 0) <= a.max_dur]
    # spread the sample over the kits: round-robin through kits in random order
    rnd = random.Random(a.seed)
    by_kit = {}
    for r in pool:
        by_kit.setdefault(r[c_kit], []).append(r)
    for v in by_kit.values():
        rnd.shuffle(v)
    kits = sorted(by_kit)
    rnd.shuffle(kits)
    chosen = []
    while len(chosen) < a.n and any(by_kit.values()):
        for k in kits:
            if by_kit[k] and len(chosen) < a.n:
                chosen.append(by_kit[k].pop())
    print(f'{len(pool)} candidates in {len(kits)} kits; fetching {len(chosen)}', flush=True)
    ok = 0
    for i, r in enumerate(chosen):
        name = f'{a.split}-{i:04d}'
        if os.path.exists(os.path.join(a.out, name + '.json')):
            ok += 1
            continue
        try:
            notes = read_midi_notes(z.read(prefix + r[c_midi]))
            x = to_mono_22050(z.read(prefix + r[c_audio]))
        except Exception as e:
            print('skip', r[c_audio], repr(e)[:160], flush=True)
            continue
        labels = [[round(t, 4), NOTE_CLASS[n], round(v / 127, 3)] for t, n, v in notes if n in NOTE_CLASS]
        shift = best_shift(labels, audio_onsets(x))
        if shift:
            labels = [[round(t + shift, 4), c, v] for t, c, v in labels if t + shift >= 0]
        if a.i16:
            (np.clip(x, -1, 1) * 32767).astype('<i2').tofile(os.path.join(a.out, name + '.i16'))
        else:
            x.tofile(os.path.join(a.out, name + '.f32'))
        json.dump({'labels': labels, 'kit': r[c_kit], 'style': r.get(c_style, '') if c_style else '',
                   'bpm': r.get(c_bpm, '') if c_bpm else '', 'source': r[c_audio], 'duration': len(x) / 22050, 'shift': shift},
                  open(os.path.join(a.out, name + '.json'), 'w'))
        ok += 1
        if i % 20 == 0:
            print(f'{i + 1}/{len(chosen)} {r[c_kit]} {len(labels)} notes', flush=True)
    print('done', ok, 'files', flush=True)


if __name__ == '__main__':
    main()
