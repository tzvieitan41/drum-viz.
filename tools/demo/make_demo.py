"""The app's demo song: a real human drum performance from E-GMD (Google, CC BY 4.0) with a band part made
here from scratch (bass, chords, guitar, electric piano), so it can ship with the app without any rights issue.

Usage: python3 make_demo.py OUT_DIR [--n-kits 4] [--seconds 60]
Picks one rock/pop/funk groove in 4/4 (95-125 bpm, at least 50 s), renders it on a few kits and writes for
each: demo-KIT.mp3 (stereo, 44.1 kHz) and demo-KIT.json (the drum labels from the MIDI, for checking).
"""
import argparse, csv, io, json, os, random, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, resample_poly

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'bench'))
from egmd_fetch import open_archive, read_midi_notes, NOTE_CLASS, audio_onsets, best_shift
from egmd_songs import load_wav, env_adsr, saw, karplus, SR

hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def lp(x, fc, order=2):
    b, a = butter(order, fc / (SR / 2)); return lfilter(b, a, x)

def band(n, bpm, t0, rnd):
    """Am - F - C - G, two bars each pass: bass on eighths, soft chords, a plucked guitar and electric-piano stabs."""
    beat = 60 / bpm; bar = 4 * beat
    prog = [(57, [0, 3, 7]), (53, [0, 4, 7]), (48, [0, 4, 7]), (55, [0, 4, 7])]   # root MIDI note, chord
    L = np.zeros(n); R = np.zeros(n)
    def add(sig, start, pan, gain):
        s = int(round(start * SR)); e = min(n, s + len(sig))
        if s < 0 or s >= n or e <= s: return
        L[s:e] += sig[:e - s] * gain * (1 - pan); R[s:e] += sig[:e - s] * gain * (1 + pan)
    k = 0; t = t0
    while t < n / SR:
        root, ch = prog[(k // 2) % 4]
        # bass: eighth notes on the root, an octave jump on the "and" of 4
        for q in range(8):
            m = root - 24 + (12 if q == 7 else 0); ln = int(beat * 0.45 * SR)
            add(lp(saw(hz(m), ln, rnd, 10), 700) * env_adsr(ln, 0.004, 0.06, 0.75, 0.03), t + q * beat / 2, 0, 0.42)
        # chords: a soft pad under the whole bar
        ln = int(bar * SR)
        pad = sum(lp(saw(hz(root - 12 + 12 + c), ln, rnd, 6), 1800) for c in ch)
        add(pad * env_adsr(ln, 0.3, 0.4, 0.7, 0.4), t, -0.25, 0.05)
        # guitar: plucked arpeggio in eighths
        for q in range(8):
            if q in (3, 7) and rnd.random() < 0.5: continue
            m = root + ch[[0, 1, 2, 1, 0, 2, 1, 2][q]] + (12 if q >= 4 else 0); ln = int(beat * 0.9 * SR)
            add(karplus(hz(m), ln, rnd, 0.995) * 0.6, t + q * beat / 2, 0.45, 0.32)
        # electric piano: short chord stabs on the off-beats of 2 and 4
        for q in (1.5, 3.5):
            ln = int(beat * 0.6 * SR); tt = np.arange(ln) / SR
            ep = sum((np.sin(2 * np.pi * hz(root + c) * tt) + 0.3 * np.sin(4 * np.pi * hz(root + c) * tt)) for c in ch)
            add(ep * np.exp(-tt / 0.25) * env_adsr(ln, 0.003, 0.05, 1, 0.05), t + q * beat, -0.5, 0.07)
        t += bar; k += 1
    return np.stack([L, R], 1).astype(np.float32)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--n-kits', type=int, default=4); ap.add_argument('--seconds', type=float, default=60)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    z = open_archive(); names = z.namelist()
    csv_name = next(n for n in names if n.endswith('.csv')); prefix = csv_name.rsplit('/', 1)[0] + '/' if '/' in csv_name else ''
    rows = list(csv.DictReader(io.StringIO(z.read(csv_name).decode('utf-8'))))
    ok = lambda r: (r['beat_type'] == 'beat' and r['time_signature'] == '4-4' and 95 <= float(r['bpm'] or 0) <= 125
                    and float(r['duration'] or 0) >= 50 and r['style'].split('/')[0] in ('rock', 'pop', 'funk', 'soul'))
    pool = [r for r in rows if ok(r)]
    by_perf = {}
    for r in pool: by_perf.setdefault(r['midi_filename'].rsplit('_', 1)[0], []).append(r)   # one performance, many kits: NAME_KIT.midi
    # the performance rendered on the most kits, preferring rock
    best = sorted(by_perf.values(), key=lambda v: (-(v[0]['style'].startswith('rock')), -len(v)))[0]
    print('performance', best[0]['drummer'], best[0]['session'], best[0]['style'], best[0]['bpm'], 'kits:', sorted(set(r['kit_name'] for r in best)), flush=True)
    rnd = random.Random(7); kits = best[:]; rnd.shuffle(kits)
    pref = [r for r in kits if any(w in r['kit_name'].lower() for w in ('acoustic', 'rock', 'studio', 'vintage', 'pop'))]
    chosen = (pref + [r for r in kits if r not in pref])[:a.n_kits]
    for r in chosen:
        notes = read_midi_notes(z.read(prefix + r['midi_filename'])); d = load_wav(z.read(prefix + r['audio_filename']))
        labels = [[round(t, 4), NOTE_CLASS[nn], round(v / 127, 3)] for t, nn, v in notes if nn in NOTE_CLASS]
        mono22 = resample_poly(d.mean(1), 1, 2).astype(np.float32); shift = best_shift(labels, audio_onsets(mono22))
        if shift: labels = [[round(t + shift, 4), c, v] for t, c, v in labels if t + shift >= 0]
        n = min(len(d), int(a.seconds * SR)); d = d[:n]; labels = [l for l in labels if l[0] < n / SR - 0.05]
        bpm = float(r['bpm']); t0 = min([l[0] for l in labels if l[1] == 0] or [0])
        acc = band(n, bpm, t0, np.random.RandomState(11))
        rms = lambda s: float(np.sqrt((s ** 2).mean()) + 1e-9)
        mix = d + acc * (rms(d) / rms(acc) * 0.85)
        fade = int(3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
        mix *= 0.89 / max(1e-6, np.abs(mix).max())
        kit = ''.join(ch if ch.isalnum() else '-' for ch in r['kit_name'].lower()).strip('-')
        wav = os.path.join(a.out, f'demo-{kit}.wav'); wavfile.write(wav, SR, (mix * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '160k', wav[:-4] + '.mp3'], check=True); os.remove(wav)
        json.dump({'labels': labels, 'kit': r['kit_name'], 'style': r['style'], 'bpm': r['bpm'], 'drummer': r['drummer'], 'session': r['session'],
                   'source': r['audio_filename'], 'shift': shift, 'duration': n / SR, 'license': 'Drums: E-GMD (Google), CC BY 4.0. Band part: made by StikkoDrum.'},
                  open(wav[:-4] + '.json', 'w'))
        print('wrote', kit, round(n / SR, 1), 's', len(labels), 'notes', flush=True)

if __name__ == '__main__':
    main()
