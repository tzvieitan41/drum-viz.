// Training rows from real drumming (E-GMD sample from egmd_fetch.py): runs the app's detector on each
// performance (drum-track mode) and writes one row per candidate attack: file, time, the 46 numbers the
// classifier sees, then 9 labels (which drums were really played within 30 ms). Candidates with no drum
// get all-zero labels, which teaches the network to say "nothing here".
// Usage: node egmd_feats.js DATA_DIR OUT.csv [--eager]
const fs = require('fs'), vm = require('vm'), path = require('path');
const [dir, outFile] = process.argv.slice(2), eager = process.argv.includes('--eager');
let src = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8').match(/<script id="dsp" type="text\/plain">([\s\S]*?)<\/script>/)[1];
if (eager) src = src.replace('var MODEL={', 'var MODEL={"eager":true,');
const msgs = []; const ctx = { self: { postMessage: m => msgs.push(m) }, Math, Float32Array, Float64Array, Int16Array, Int8Array, Int32Array, Uint32Array, Object, Array, String, isFinite, Infinity, JSON };
vm.createContext(ctx); vm.runInContext(src, ctx);
const FPS = 22050 / 128, out = fs.createWriteStream(outFile); let nf = 0, rows = 0, pos = 0, truthN = 0;
for (const f of fs.readdirSync(dir).filter(f => /\.(f32|i16)$/.test(f)).sort()) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, f.replace(/\.(f32|i16)$/, '.json'))));
  const b = fs.readFileSync(path.join(dir, f)), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const x = f.endsWith('.i16') ? Float32Array.from(new Int16Array(ab), v => v / 32768) : new Float32Array(ab);
  msgs.length = 0; ctx.self.onmessage({ data: { samples: x, sr: 22050, stem: true, debug: true } });
  const done = msgs.find(m => m.type === 'done'); if (!done || !done.debug) { console.error('fail', f); continue; }
  const lab = meta.labels; truthN += lab.length;
  const kit = (meta.kit || '').replace(/[,\n]/g, ' ');
  done.debug.ev.forEach(e => {
    const t = e.t / FPS, y = new Array(9).fill(0);
    lab.forEach(([lt, c]) => { if (Math.abs(lt - t) < 0.03) y[c] = 1; });
    if (y.some(v => v)) pos++;
    out.write([f + '|' + kit, t.toFixed(4), ...e.x.map(v => +v.toFixed(5)), ...y].join(',') + '\n'); rows++;
  });
  if (++nf % 100 === 0) console.log(nf, 'files', rows, 'rows');
}
out.end(); console.log('files', nf, 'rows', rows, 'with a drum', pos, 'notes', truthN);
