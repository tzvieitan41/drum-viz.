// Accuracy benchmark on real human drumming (E-GMD sample made by egmd_fetch.py).
// Runs the app's own detector three ways and scores every drum against what was really played:
//   rules    - drum-track pass with the hand-written rules only
//   network  - drum-track pass with the learned classifier (what decides kick/snare/hi-hat in the app)
//   app      - the app's two passes (drum track + full song) merged the way the app merges them
// Usage: node egmd_eval.js DATA_DIR [OUT_PREFIX]   -> OUT_PREFIX.json and OUT_PREFIX.md
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = process.argv[2], out = process.argv[3] || 'bench';
const root = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script id="dsp" type="text\/plain">([\s\S]*?)<\/script>/)[1];
const msgs = [];
const ctx = { self: { postMessage: m => msgs.push(m) }, Math, Float32Array, Float64Array, Int16Array, Int8Array, Int32Array, Uint32Array, Object, Array, String, isFinite, Infinity, JSON };
vm.createContext(ctx); vm.runInContext(src, ctx);
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const mergeHits = new Function(appSrc.match(/function mergeHits[\s\S]*?\n}\n/)[0] + appSrc.match(/var MERGE_ADD[\s\S]*?\nfunction mergeStemAll[\s\S]*?\n}\n/)[0] + '\nreturn mergeHits;')();

const { NAMES, TOL, newAcc, score, summary, cls } = require('./score.js');
function run(x, stem, noModel) {
  msgs.length = 0; ctx.self.onmessage({ data: { samples: x, sr: 22050, stem, noModel } });
  const m = msgs.find(m => m.type === 'done'); if (!m) throw new Error((msgs.find(m => m.type === 'error') || {}).message || 'no result');
  return m;
}
const files = fs.readdirSync(dir).filter(f => /\.(f32|i16)$/.test(f)).sort();
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const accs = { rules: newAcc(), network: newAcc(), app: newAcc() };
const kits = {};
let secs = 0; const t0 = Date.now();
files.forEach((f, i) => {
  if (only && !only.test(f)) return;
  const meta = JSON.parse(fs.readFileSync(path.join(dir, f.replace(/\.(f32|i16)$/, '.json'))));
  const buf = fs.readFileSync(path.join(dir, f)), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
  const x = f.endsWith('.i16') ? Float32Array.from(new Int16Array(ab), v => v / 32768) : new Float32Array(ab); secs += x.length / 22050;
  const labels = meta.labels;
  try {
    const rules = run(x.slice(), true, true), net = run(x.slice(), true, false), mix = run(x.slice(), false, false);
    score(accs.rules, labels, rules.hits); score(accs.network, labels, net.hits);
    const app = mergeHits(net.hits, mix.hits, net.onsets || [], net.model === 'real'); score(accs.app, labels, app);
    (kits[meta.kit] = kits[meta.kit] || newAcc()); score(kits[meta.kit], labels, app);
  } catch (e) { console.error('fail', f, e.message); }
  if (i % 25 === 0) console.log(`${i + 1}/${files.length}`);
});
const res = { when: new Date().toISOString(), tolMs: TOL * 1000, audioMinutes: +(secs / 60).toFixed(1), seconds: Math.round((Date.now() - t0) / 1000),
  rules: summary(accs.rules), network: summary(accs.network), app: summary(accs.app),
  perKit: Object.fromEntries(Object.entries(kits).map(([k, a]) => [k, +summary(a).overallF1.toFixed(3)])) };
fs.writeFileSync(out + '.json', JSON.stringify(res, null, 1));

const pct = v => (v * 100).toFixed(0) + '%', gq = g => g.quiet ? pct(g.recallQuiet) : 'n/a';
let md = `# Accuracy on real human drumming (E-GMD sample)\n\n${res.app.files} performances, ${res.audioMinutes} minutes, tolerance ±${res.tolMs} ms. Clean drum recordings (no other instruments).\n\n`;
md += '| | rules | network | app (both passes) |\n|---|---|---|---|\n';
md += `| overall F1 | ${pct(res.rules.overallF1)} | ${pct(res.network.overallF1)} | ${pct(res.app.overallF1)} |\n`;
md += `| any-drum onsets found / correct | ${pct(res.rules.onsets.recall)} / ${pct(res.rules.onsets.precision)} | ${pct(res.network.onsets.recall)} / ${pct(res.network.onsets.precision)} | ${pct(res.app.onsets.recall)} / ${pct(res.app.onsets.precision)} |\n`;
md += `| timing error median / 90% (ms) | ${res.rules.onsets.medianErrMs.toFixed(1)} / ${res.rules.onsets.p90ErrMs.toFixed(1)} | ${res.network.onsets.medianErrMs.toFixed(1)} / ${res.network.onsets.p90ErrMs.toFixed(1)} | ${res.app.onsets.medianErrMs.toFixed(1)} / ${res.app.onsets.p90ErrMs.toFixed(1)} |\n`;
md += `| snare: quiet (ghost) / loud found | ${gq(res.rules.snareGhost)} / ${pct(res.rules.snareGhost.recallLoud)} | ${gq(res.network.snareGhost)} / ${pct(res.network.snareGhost.recallLoud)} | ${gq(res.app.snareGhost)} / ${pct(res.app.snareGhost.recallLoud)} |\n\n`;
md += '## App, per drum\n\n| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |\n|---|---|---|---|---|---|---|---|\n';
res.app.perDrum.forEach(d => { md += `| ${d.drum} | ${d.truth} | ${d.found} | ${pct(d.recall)} | ${pct(d.precision)} | ${pct(d.f1)} | ${pct(d.recall50)} | ${Object.entries(d.missedAs).slice(0, 3).map(([k, v]) => k + ' ' + v).join(', ')} |\n`; });
md += '\n## App, overall F1 per kit\n\n' + Object.entries(res.perKit).sort((a, b) => a[1] - b[1]).map(([k, v]) => `- ${k}: ${pct(v)}`).join('\n') + '\n';
fs.writeFileSync(out + '.md', md);
console.log(md);
