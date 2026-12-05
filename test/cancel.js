// Waiting screen: a time-left line appears while separating, the cancel button stops the song opening.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); indexedDB.deleteDatabase('drum-stems'); indexedDB.deleteDatabase('stikkodrum-songs'); });
 await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(500);
 await p.setInputFiles('#file','test/hard112.wav');
 let eta='', shot=false;
 for(let i=0;i<12;i++){ await p.waitForTimeout(250); const s=await p.evaluate(()=>({e:document.getElementById('ovEta').textContent, c:!document.getElementById('ovCancel').hidden, o:!document.getElementById('overlay').hidden}));
   if(s.e && !eta){ eta=s.e; } if(s.o && s.c && !shot && i>4){ await p.screenshot({path:'/home/claude/shots/wait-he.png'}); shot=true; } if(eta && shot) break; }
 const cancelVisible=await p.evaluate(()=>!document.getElementById('ovCancel').hidden);
 await p.click('#ovCancel'); await p.waitForTimeout(8000);
 const r=await p.evaluate(()=>({overlay:!document.getElementById('overlay').hidden, hits:__drum.hits.length, msg:document.getElementById('msg').textContent, play:!document.getElementById('playBtn').disabled}));
 // a fresh open still works after canceling
 await p.setInputFiles('#file','test/hard112.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 console.log(JSON.stringify({eta, cancelVisible, afterCancel:r, reopenHits:await p.evaluate(()=>__drum.hits.length)}), 'errors', errs.length?errs:'none'); await b.close(); })();
