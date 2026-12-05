"""Trains the app's drum classifier on real human drumming (rows from egmd_feats.js).

Usage: python3 train_egmd.py TRAIN.csv[.gz] VAL.csv[.gz] [--synthetic tools-adt-train.csv] [--hidden 96,48]
Writes model.json: weights + per-drum thresholds tuned on the validation rows, with "eager": true so the
app finds attack candidates eagerly and lets the network reject the ones with no drum.
Row layout: id, time, 46 numbers, 9 labels (kick, snare, hh closed, hh open, tom high, tom mid, tom floor,
ride, crash).
"""
import argparse, gzip, json, sys
import numpy as np
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler

NAMES = ['kick', 'snare', 'hhC', 'hhO', 'tomH', 'tomM', 'tomL', 'ride', 'crash']


def load(path):
    op = gzip.open if path.endswith('.gz') else open
    X, Y, G = [], [], []
    with op(path, 'rt') as f:
        for line in f:
            r = line.rstrip('\n').split(',')
            if len(r) < 57:
                continue
            X.append([float(v) for v in r[2:48]]); Y.append([int(float(v)) for v in r[48:57]]); G.append(r[0].split('|')[-1])
    return np.array(X, np.float32), np.array(Y, np.int8), np.array(G)


def f1(p, y):
    tp = (p & y).sum(); return 2 * tp / max(1, 2 * tp + (p & ~y).sum() + (~p & y).sum())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('train'); ap.add_argument('val')
    ap.add_argument('--synthetic', default=None)
    ap.add_argument('--extra', action='append', default=[], help='more rows as FILE:REPEAT (e.g. songs.csv.gz:2)')
    ap.add_argument('--hidden', default='96,48')
    ap.add_argument('--out', default='model.json')
    a = ap.parse_args()
    Xtr, Ytr, Gtr = load(a.train)
    Xva, Yva, _ = load(a.val)
    print('train rows', len(Xtr), 'kits', len(set(Gtr)), 'val rows', len(Xva))
    print('positives per drum (train):', dict(zip(NAMES, Ytr.sum(0).tolist())))
    if a.synthetic:
        Xs, Ys, _ = load(a.synthetic)
        Xtr = np.concatenate([Xtr, Xs]); Ytr = np.concatenate([Ytr, Ys])
        print('plus synthetic rows', len(Xs))
    for spec in a.extra:
        f, k = (spec.rsplit(':', 1) + ['1'])[:2] if ':' in spec else (spec, '1')
        Xe, Ye, _ = load(f)
        Xtr = np.concatenate([Xtr] + [Xe] * int(k)); Ytr = np.concatenate([Ytr] + [Ye] * int(k))
        print('plus', len(Xe), 'rows from', f, 'x', k)
    # rare drums (toms, open hi-hat, crash) count more, so the network does not just ignore them
    freq = Ytr.mean(0) + 1e-3
    w = 1 + (np.clip(0.05 / freq, 1, 8)[None, :] * Ytr).max(1)
    rep = np.repeat(np.arange(len(Xtr)), np.round(w).astype(int))
    sc = StandardScaler().fit(Xtr)
    hidden = tuple(int(v) for v in a.hidden.split(','))
    clf = MLPClassifier(hidden_layer_sizes=hidden, alpha=1e-4, max_iter=200, early_stopping=True, validation_fraction=0.1,
                        random_state=0, learning_rate_init=1e-3, batch_size=512, n_iter_no_change=12)
    clf.fit(sc.transform(Xtr[rep]), Ytr[rep])
    P = clf.predict_proba(sc.transform(Xva))
    # per-drum decision threshold that gives the best F1 on the validation rows
    th = []
    for c in range(9):
        y = Yva[:, c] == 1
        best = max(((f1(P[:, c] > t, y), t) for t in np.arange(0.15, 0.86, 0.05)), default=(0, 0.5))
        th.append(round(float(best[1]), 2))
    print('row-level F1 on validation (threshold):')
    for c, n in enumerate(NAMES):
        y = Yva[:, c] == 1
        print(f'  {n:6s} {f1(P[:, c] > th[c], y) * 100:5.1f}%  at {th[c]:.2f}   (at 0.5: {f1(P[:, c] > 0.5, y) * 100:5.1f}%)  positives {int(y.sum())}')
    any_y = Yva.any(1); any_p = (P > np.array(th)).any(1)
    print(f'  any drum at this attack: {f1(any_p, any_y) * 100:.1f}%')
    json.dump({'eager': True, 'th': th, 'mean': sc.mean_.tolist(), 'scale': sc.scale_.tolist(),
               'W': [w.round(5).tolist() for w in clf.coefs_], 'b': [b.round(5).tolist() for b in clf.intercepts_]},
              open(a.out, 'w'), separators=(',', ':'))
    print('wrote', a.out)


if __name__ == '__main__':
    main()
