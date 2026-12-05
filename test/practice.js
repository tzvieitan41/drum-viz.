// Practice tools in the app: slow to 75% (the song gets longer, position moves at 0.75x, the same hits
// are drawn), then a loop between two hits that wraps around while playing. Screenshot in Hebrew.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
 await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file','test/hard112.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const shown=await p.evaluate(()=>!document.getElementById('practice').hidden);
 // 100 -> 90 -> 75
 await p.click('#speedBtn'); await p.waitForFunction(()=>document.getElementById('overlay').hidden && __drum.str.length>0,{timeout:120000});
 await p.click('#speedBtn'); await p.waitForFunction(()=>document.getElementById('overlay').hidden && __drum.str.some(x=>x.rate===0.75),{timeout:120000});
 const sp=await p.evaluate(()=>({rate:__drum.rate, label:document.getElementById('speedVal').textContent, len:__drum.str.find(x=>x.rate===0.75).buf.duration, dur:__drum.duration}));
 await p.click('#playBtn'); await p.waitForTimeout(600);
 const a1=await p.evaluate(()=>heardPos(performance.now())); await p.waitForTimeout(2000); const a2=await p.evaluate(()=>heardPos(performance.now()));
 // loop: mark start now, end ~2.5 s of song later
 await p.click('#loopBtn'); const A=await p.evaluate(()=>__drum.loop.a);
 await p.waitForTimeout(3400); await p.click('#loopBtn');
 const L=await p.evaluate(()=>({a:__drum.loop.a, b:__drum.loop.b, label:document.getElementById('loopLbl').textContent, band:!document.getElementById('loopBand').hidden}));
 const seen=[]; for(let i=0;i<30;i++){ await p.waitForTimeout(200); seen.push(+(await p.evaluate(()=>heardPos(performance.now()))).toFixed(2)); }
 const inside=seen.every(x=>x>=L.a-0.05&&x<=L.b+0.05), wrapped=seen.some((x,i)=>i>0&&x<seen[i-1]-0.5);
 await p.screenshot({path:'/home/claude/shots/practice-he.png'});
 await p.click('#loopBtn'); const cleared=await p.evaluate(()=>__drum.loop===null && document.getElementById('loopBand').hidden);
 console.log(JSON.stringify({shown, sp, speedMeasured:((a2-a1)/2).toFixed(3), A, L, inside, wrapped, cleared}), 'errors', errs.length?errs:'none'); await b.close(); })();
