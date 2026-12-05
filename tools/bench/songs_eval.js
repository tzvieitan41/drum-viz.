// The whole app on song-like material (egmd_songs.py): the page runs in a headless browser exactly as on a
// phone (drum separation, then detection), and what it draws is scored against the real drumming.
// Usage: node songs_eval.js DATA_DIR OUT_PREFIX [--rows rows.csv] [--models current,path/to/model.json,...]
//   --models: each entry is scored; "current" is the model in index.html, a .json is put in its place.
//   --rows:   also writes training rows from the drum-track attacks (46 numbers + 9 labels), first model only.
// Needs the app served at http://localhost:8766/ (python3 -m http.server 8766 in the repo).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const S = require('./score.js');
const args = process.argv.slice(2), dir = args[0], out = args[1];
const opt = k => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : null; };
const models = (opt('--models') || 'current').split(','), rowsFile = opt('--rows');
const root = path.join(__dirname, '..', '..');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.wav')).sort();
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const results = {}, rowsOut = rowsFile ? fs.createWriteStream(rowsFile) : null;
  for (const [mi, m] of models.entries()) {
    let html = null;
    if (m !== 'current') {
      const s = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), mj = fs.readFileSync(m, 'utf8').trim();
      html = s.replace(/(\/\/ <model>[^\n]*\n)var MODEL=[\s\S]*?;\n(\/\/ <\/model>)/, (_, a, c) => a + 'var MODEL=' + mj + ';\n' + c);
    }
    const acc = S.newAcc(); let secs = 0, sepFail = 0; const t0 = Date.now();
    for (const [i, f] of files.entries()) {
      const meta = JSON.parse(fs.readFileSync(path.join(dir, f.replace('.wav', '.json'))));
      const ctx = await b.newContext(); const p = await ctx.newPage();
      if (html) await p.route('**/index.html', r => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
      await p.addInitScript(() => { localStorage.setItem('introSeen', '1'); });
      await p.goto('http://localhost:8766/index.html');
      await p.setInputFiles('#file', path.join(dir, f));
      try { await p.waitForFunction(() => window.__drum && (__drum.hits.length > 0 || __drum.loading === false) && document.getElementById('overlay').hidden, { timeout: 600000 }); }
      catch (e) { console.error('timeout', f); await ctx.close(); continue; }
      const r = await p.evaluate(() => ({ hits: __drum.hits.map(h => ({ t: h.t, d: h.d })), ev: (__drum.stemEvents || []), sep: __drum.sepOk, dur: __drum.duration }));
      await ctx.close();
      secs += r.dur || 0; if (!r.sep) sepFail++;
      S.score(acc, meta.labels, r.hits);
      if (rowsOut && mi === 0) r.ev.forEach(e => { const y = new Array(9).fill(0); meta.labels.forEach(([lt, c]) => { if (Math.abs(lt - e.t) < 0.03) y[c] = 1; });
        rowsOut.write([f + '|' + (meta.kit || '').replace(/[,\n]/g, ' '), e.t.toFixed(4), ...e.x, ...y].join(',') + '\n'); });
      if (i % 10 === 0) console.log(m, `${i + 1}/${files.length}`, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    results[m] = { summary: S.summary(acc), minutes: +(secs / 60).toFixed(1), sepFailed: sepFail, seconds: Math.round((Date.now() - t0) / 1000) };
  }
  if (rowsOut) rowsOut.end();
  await b.close();
  const first = results[models[0]];
  let md = `# Accuracy on song-like material (whole app, with drum separation)\n\n${files.length} songs, ${first.minutes} minutes: real drumming from E-GMD (CC BY 4.0) with a generated accompaniment (bass, chords, guitar, voice), tolerance ±${S.TOL * 1000} ms.\n\n`;
  md += S.headTable(models.map(m => [path.basename(m), results[m].summary])) + '\n';
  models.forEach(m => { md += `## ${path.basename(m)}${results[m].sepFailed ? ` (separation failed on ${results[m].sepFailed})` : ''}\n\n` + S.perDrumTable(results[m].summary) + '\n'; });
  fs.writeFileSync(out + '.md', md); fs.writeFileSync(out + '.json', JSON.stringify(results, null, 1));
  console.log(md);
})();
