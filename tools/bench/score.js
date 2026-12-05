// Scoring shared by the benchmarks: per drum found/correct/F1 (±30 ms), any-drum onsets and timing,
// quiet snare notes, and what a missed hit was drawn as instead.
const NAMES = ['kick', 'snare', 'hh closed', 'hh open', 'tom high', 'tom mid', 'tom floor', 'ride', 'crash'];
const TOL = 0.03, TOL2 = 0.05;
const cls = d => d === 9 ? 8 : d;
function newAcc() { return { tp: Array(9).fill(0), fp: Array(9).fill(0), fn: Array(9).fill(0), tp50: Array(9).fill(0), conf: Array.from({ length: 9 }, () => Array(10).fill(0)),
  onT: 0, onH: 0, onTP: 0, errs: [], ghostT: 0, ghostTP: 0, loudT: 0, loudTP: 0, files: 0 }; }
function score(acc, labels, hits) {
  for (let c = 0; c < 9; c++) {
    const T = labels.filter(l => l[1] === c), H = hits.filter(h => cls(h.d) === c), used = new Set(), used50 = new Set();
    T.forEach(([t, , v]) => {
      let bi = -1, bd = TOL; H.forEach((h, i) => { const d = Math.abs(h.t - t); if (!used.has(i) && d < bd) { bd = d; bi = i; } });
      if (bi >= 0) { used.add(bi); acc.tp[c]++; } else {
        acc.fn[c]++;
        // what did the app draw there instead? (9 = nothing)
        const other = hits.filter(h => Math.abs(h.t - t) < TOL).map(h => cls(h.d));
        if (other.length) other.forEach(o => acc.conf[c][o]++); else acc.conf[c][9]++;
      }
      if (c === 1) { if (v < 0.35) { acc.ghostT++; if (bi >= 0) acc.ghostTP++; } else { acc.loudT++; if (bi >= 0) acc.loudTP++; } }
      let b2 = -1, d2 = TOL2; H.forEach((h, i) => { const d = Math.abs(h.t - t); if (!used50.has(i) && d < d2) { d2 = d; b2 = i; } });
      if (b2 >= 0) { used50.add(b2); acc.tp50[c]++; }
    });
    acc.fp[c] += H.length - used.size;
  }
  // onsets, whatever the drum: is there a hit at all, and how far off in time
  const tt = []; labels.map(l => l[0]).sort((a, b) => a - b).forEach(t => { if (!tt.length || t - tt[tt.length - 1] > 0.015) tt.push(t); });
  const ht = []; hits.map(h => h.t).sort((a, b) => a - b).forEach(t => { if (!ht.length || t - ht[ht.length - 1] > 0.015) ht.push(t); });
  const used = new Set();
  tt.forEach(t => { let bi = -1, bd = TOL; ht.forEach((h, i) => { const d = Math.abs(h - t); if (!used.has(i) && d < bd) { bd = d; bi = i; } });
    if (bi >= 0) { used.add(bi); acc.onTP++; acc.errs.push(ht[bi] - t); } });
  acc.onT += tt.length; acc.onH += ht.length; acc.files++;
}
function summary(acc) {
  const f1 = c => 2 * acc.tp[c] / Math.max(1, 2 * acc.tp[c] + acc.fp[c] + acc.fn[c]);
  const sum = a => a.reduce((x, y) => x + y, 0), TP = sum(acc.tp), FP = sum(acc.fp), FN = sum(acc.fn);
  const e = acc.errs.map(Math.abs).sort((a, b) => a - b), q = p => e.length ? e[Math.min(e.length - 1, Math.floor(p * e.length))] * 1000 : 0;
  return {
    files: acc.files, overallF1: 2 * TP / Math.max(1, 2 * TP + FP + FN), macroF1: NAMES.reduce((a, _, c) => a + f1(c), 0) / 9,
    perDrum: NAMES.map((n, c) => ({ drum: n, truth: acc.tp[c] + acc.fn[c], found: acc.tp[c] + acc.fp[c],
      recall: acc.tp[c] / Math.max(1, acc.tp[c] + acc.fn[c]), precision: acc.tp[c] / Math.max(1, acc.tp[c] + acc.fp[c]), f1: f1(c),
      recall50: acc.tp50[c] / Math.max(1, acc.tp[c] + acc.fn[c]),
      missedAs: Object.fromEntries(acc.conf[c].map((v, o) => [o === 9 ? 'nothing' : NAMES[o], v]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])) })),
    onsets: { recall: acc.onTP / Math.max(1, acc.onT), precision: acc.onTP / Math.max(1, acc.onH), medianErrMs: q(0.5), p90ErrMs: q(0.9),
      meanSignedMs: acc.errs.length ? acc.errs.reduce((a, b) => a + b, 0) / acc.errs.length * 1000 : 0 },
    snareGhost: { recallQuiet: acc.ghostTP / Math.max(1, acc.ghostT), recallLoud: acc.loudTP / Math.max(1, acc.loudT), quiet: acc.ghostT, loud: acc.loudT }
  };
}


const pct = v => (v * 100).toFixed(0) + '%', gq = g => g.quiet ? pct(g.recallQuiet) : 'n/a';
function perDrumTable(s) {
  let md = '| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |\n|---|---|---|---|---|---|---|---|\n';
  s.perDrum.forEach(d => { md += `| ${d.drum} | ${d.truth} | ${d.found} | ${pct(d.recall)} | ${pct(d.precision)} | ${pct(d.f1)} | ${pct(d.recall50)} | ${Object.entries(d.missedAs).slice(0, 3).map(([k, v]) => k + ' ' + v).join(', ')} |\n`; });
  return md;
}
function headTable(cols) {   // cols: [[name, summary], ...]
  let md = '| | ' + cols.map(c => c[0]).join(' | ') + ' |\n|---|' + cols.map(() => '---|').join('') + '\n';
  md += '| overall F1 | ' + cols.map(c => pct(c[1].overallF1)).join(' | ') + ' |\n';
  md += '| any-drum onsets found / correct | ' + cols.map(c => pct(c[1].onsets.recall) + ' / ' + pct(c[1].onsets.precision)).join(' | ') + ' |\n';
  md += '| timing error median / 90% (ms) | ' + cols.map(c => c[1].onsets.medianErrMs.toFixed(1) + ' / ' + c[1].onsets.p90ErrMs.toFixed(1)).join(' | ') + ' |\n';
  md += '| snare: quiet (ghost) / loud found | ' + cols.map(c => gq(c[1].snareGhost) + ' / ' + pct(c[1].snareGhost.recallLoud)).join(' | ') + ' |\n';
  return md;
}
module.exports = { NAMES, TOL, newAcc, score, summary, pct, perDrumTable, headTable, cls };
