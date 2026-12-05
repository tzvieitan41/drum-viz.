// Simulates the Android app shell: a fake Capacitor App plugin, then presses the back button
// with different screens open and checks what closes.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:393,height:851},userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36'});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); window.__exited=0; const L={};
   window.Capacitor={ isNativePlatform:()=>true, Plugins:{ App:{ addListener:(n,f)=>{L[n]=f;}, exitApp:()=>{window.__exited++;} } } }; window.__back=()=>L.backButton&&L.backButton(); });
 await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(500);
 const st=()=>p.evaluate(()=>({big:!document.getElementById('bigSnare').hidden, edit:!document.getElementById('editSheet').hidden, intro:!document.getElementById('intro').hidden, exited:__exited, sw: !!(navigator.serviceWorker&&navigator.serviceWorker.controller), native:document.documentElement.classList.contains('native')}));
 const out=[];
 await p.click('#bigSnareBtn'); out.push(['big open',await st()]); await p.evaluate(()=>__back()); out.push(['after back',await st()]);
 await p.click('#helpBtn').catch(()=>p.evaluate(()=>{document.getElementById('intro').hidden=false;})); out.push(['intro open',await st()]); await p.evaluate(()=>__back()); out.push(['after back',await st()]);
 await p.evaluate(()=>__back()); out.push(['back on main',await st()]);
 await p.evaluate(()=>{ window.reportProblem('test','x',true); }); const card=await p.evaluate(()=>[...document.querySelectorAll('#problemCard button')].map(b=>b.textContent));
 out.forEach(o=>console.log(o[0].padEnd(12), JSON.stringify(o[1]))); console.log('problem card buttons', card, '| errors', errs.length?errs:'none'); await b.close(); })();
