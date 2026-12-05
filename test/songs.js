// My songs: open a song (full analysis), it appears in the list; reopen it from the list (no separation,
// no detector run, same hits); remove it (list empty, its drum track gone).
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he');
   window.__workers=0; const W=window.Worker; window.Worker=function(u,o){ window.__workers++; return new W(u,o); }; window.Worker.prototype=W.prototype; });
 await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(400);
 const t0=Date.now(); await p.setInputFiles('#file','test/hard112.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const first={ms:Date.now()-t0, hits:await p.evaluate(()=>__drum.hits.length), workers:await p.evaluate(()=>__workers)};
 await p.waitForTimeout(800);
 const list1=await p.evaluate(()=>[...document.querySelectorAll('#songList .song')].map(e=>e.innerText.replace(/\n/g,' | ')));
 await p.screenshot({path:'/home/claude/shots/songs-he.png'});
 // open another state, then reopen from the list
 await p.evaluate(()=>{ __workers=0; __drum.hits=[]; });
 const t1=Date.now(); await p.click('#songList .song .open');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const again={ms:Date.now()-t1, hits:await p.evaluate(()=>__drum.hits.length), workers:await p.evaluate(()=>__workers), events:await p.evaluate(()=>(__drum.stemEvents||[]).length)};
 await p.waitForTimeout(500);
 const n2=await p.evaluate(()=>document.querySelectorAll('#songList .song').length);
 await p.click('#songList .song .del'); await p.waitForTimeout(600);
 const after=await p.evaluate(async()=>({hidden:document.getElementById('mySongs').hidden, n:document.querySelectorAll('#songList .song').length}));
 console.log(JSON.stringify({first, list1, again, entriesAfterReopen:n2, after}), 'errors', errs.length?errs:'none'); await b.close(); })();
