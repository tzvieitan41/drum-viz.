// Demo song: one tap opens it with the drummer's own notes (no analysis wait), not added to "My songs", lane has beats.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(300);
  ok(await p.$eval('#demoBtn',e=>!!e.offsetHeight), 'demo button on the empty screen');
  const t0=Date.now(); await p.click('#demoBtn');
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:120000});
  const r=await p.evaluate(()=>({hits:__drum.hits.length, beats:__drum.beats.length, bpm:__drum.bpm, name:document.getElementById('fname').textContent, listen:!document.getElementById('listen').hidden}));
  ok(r.hits===333 && r.beats>80 && r.bpm===100, 'opened with the drummer\'s notes '+JSON.stringify(r)+' in '+((Date.now()-t0)/1000).toFixed(1)+' s');
  ok(r.listen, 'drums only / no drums available (separation ran)');
  ok(!(await p.$eval('#demoBtn',e=>!!e.offsetHeight)), 'demo button hidden once a song is open');
  await p.waitForTimeout(500); ok(await p.evaluate(()=>document.querySelectorAll('#songList > *').length)===0, 'demo not added to My songs');
  await p.evaluate(()=>{ __drum.offset=12; resetPointers(); }); await p.waitForTimeout(200); await p.screenshot({path:'/home/claude/shots3/demo.png'});
  ok(errs.length===0, 'no page errors '+errs.join('|'));
  await b.close(); console.log(fails? fails+' FAILED':'all passed'); process.exit(fails?1:0); })();
