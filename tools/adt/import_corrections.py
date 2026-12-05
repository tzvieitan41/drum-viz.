"""Turns hit-correction files sent by testers into training rows for train.py.

Usage:  python3 import_corrections.py corrections/*.json   ->  writes corrections.csv

Each correction in a file (version 2 and later) carries the 46 sound numbers the app's classifier saw for
that hit, and the drums the tester says were really played. A row here has the same layout as train.csv:
source, time, 46 numbers, then 9 labels (kick, snare, hh closed, hh open, tom high, tom mid, floor tom,
ride, crash). Corrections without numbers (older files) are counted and skipped.
"""
import json, sys

N_FEAT, N_CLS = 46, 9


def rows_from(path):
    d = json.load(open(path, encoding='utf-8'))
    if d.get('kind') != 'hit-corrections':
        raise ValueError(f'{path}: not a hit-corrections file')
    song = (d.get('song') or {}).get('name', '') or path
    out, skipped = [], 0
    for c in d.get('corrections', []):
        x = c.get('x')
        if not x or len(x) != N_FEAT:
            skipped += 1
            continue
        y = [0] * N_CLS
        for k in c.get('after', []):
            y[8 if k == 9 else k] = 1           # crash 2 counts as crash
        src = song.replace(',', ' ')
        out.append([src, f"{c['t']:.4f}"] + [f'{v:.4f}' for v in x] + [str(v) for v in y])
    return out, skipped


def main(paths):
    if not paths:
        print(__doc__)
        return
    rows, skipped = [], 0
    for p in paths:
        r, s = rows_from(p)
        rows += r
        skipped += s
        print(f'{p}: {len(r)} rows, {s} without sound numbers')
    with open('corrections.csv', 'w') as f:
        f.write('\n'.join(','.join(r) for r in rows))
    print(f'corrections.csv: {len(rows)} rows ({skipped} skipped). train.py adds them to the training data.')


if __name__ == '__main__':
    main(sys.argv[1:])
