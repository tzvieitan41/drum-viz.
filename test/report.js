// Problem reporter: Xiaomi browser user agent, a browser without WebAssembly (separation fails), a crash.
const {chromium}=require('playwright');
const MI='Mozilla/5.0 (Linux; U; Android 13; en-us; 2201117TY Build/TKQ1.221114.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/112.0.5615.136 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.5.10-gn';
(async()=>{ const b=await chromium.launch();
 async function run(name, init, act){ const c=await b.newContext({userAgent:MI, viewport:{width:393,height:851}, deviceScaleFactor:2, hasTouch:true, isMobile:true});
   const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
   await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
   if(init) await p.addInitScript(init);
   await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(600);
   if(act) await act(p);
   const r=await p.evaluate(()=>{ const c=document.getElementById('problemCard'); return {card: !!c && c.style.display!=='none', text: c?c.innerText.slice(0,500):'', simd: /simd✓/.test(window.problemReport()), browser: (window.problemReport().match(/browser: .*/)||[''])[0], hits: (window.__drum&&__drum.hits.length)||0}; });
   await p.screenshot({path:'test/rep-'+name+'.png'}); console.log(name, JSON.stringify(r), 'pageerrors', errs.length); await c.close(); }
 const load=async p=>{ await p.setInputFiles('#file','test/hard112.wav'); await p.waitForFunction(()=>document.getElementById('overlay').hidden && (__drum.hits.length>0 || document.getElementById('problemCard')),{timeout:240000}); await p.waitForTimeout(500); };
 await run('mi-normal', null, load);
 await run('mi-nowasm', ()=>{ delete window.WebAssembly; }, load);
 await run('crash', null, async p=>{ await p.evaluate(()=>setTimeout(()=>{ null.x(); },10)); await p.waitForTimeout(300); });
 await b.close(); })();
