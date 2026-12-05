// Angled view with the real pipeline: open a song, check that beats arrive for the lane, screenshot while playing.
const {chromium}=require('playwright');
(async()=>{
  const file=process.argv[2]||'test/clean112.wav', out=process.argv[3]||'/home/claude/shots3';
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file', file);
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:600000});
  const info=await p.evaluate(()=>({hits:__drum.hits.length, beats:(__drum.beats||[]).length, bpm:__drum.bpm, first:(__drum.beats||[]).slice(0,4)}));
  console.log(JSON.stringify(info));
  for(const t of [4,4.2,7.5]){ await p.evaluate(x=>{ __drum.offset=x+__drum.syncMs/1000; resetPointers(); }, t); await p.waitForTimeout(150);
    await (await p.$('#stage')).screenshot({path:`${out}/real-${t}.png`}); }
  console.log('errors:', errs.join('|')||'none'); await b.close(); })();
