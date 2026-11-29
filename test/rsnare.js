const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 await p.addInitScript(()=>localStorage.setItem('introSeen','1')); await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file','hard112.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const pick=await p.evaluate(()=>{ const R=__drum.hands.R.filter(h=>h.d===1), L=__drum.hands.L.filter(h=>h.d===1); return {R:R.slice(0,3).map(h=>h.t), L:L.slice(0,3).map(h=>h.t), nR:R.length, nL:L.length}; });
 console.log(JSON.stringify(pick));
 const shots=[]; let k=0;
 for(const [hand,t] of [['R',pick.R[1]],['L',pick.L[1]]]){ for(const dt of [-0.08,0.0,0.05]){ await p.evaluate(x=>{__drum.offset=x+__drum.syncMs/1000; __drum.ptr={};},t+dt); await p.waitForTimeout(120); await (await p.$('#stage')).screenshot({path:`rs-${hand}${k}.png`}); shots.push(`rs-${hand}${k}.png`); k++; } }
 console.log(shots.join(' ')); await b.close(); })();
