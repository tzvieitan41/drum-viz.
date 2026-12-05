// Contact sheet of the animation: freeze the song at 1/15 s steps and screenshot the kit.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); localStorage.setItem('kitView','top'); });
 await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file', process.argv[2]||'test/real1.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const t0=+(process.argv[3]||8);
 const hits=await p.evaluate(([a,b])=>__drum.hits.filter(h=>h.t>=a&&h.t<b).map(h=>h.t.toFixed(2)+':'+h.d), [t0, t0+2]);
 console.log(hits.join(' '));
 for(let i=0;i<30;i++){ await p.evaluate(x=>{ __drum.offset=x+__drum.syncMs/1000; resetPointers(); }, t0+i/15); await p.waitForTimeout(60);
   await (await p.$('#kit')).screenshot({path:`/home/claude/shots/f${String(i).padStart(2,'0')}.png`}); }
 await b.close(); })();
