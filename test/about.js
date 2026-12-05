const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[];
 for(const lang of ['he','en']){ const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{ localStorage.setItem('lang',l); },lang); await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(500);
  await p.click('#aboutBtn'); await p.waitForTimeout(300); await p.screenshot({path:'/home/claude/shots/about-'+lang+'.png'});
  await p.click('#aboutOk'); console.log(lang,'closed', await p.evaluate(()=>document.getElementById('about').hidden)); await p.close(); }
 const p=await b.newPage({viewport:{width:390,height:844}}); await p.goto('http://localhost:8766/privacy.html'); await p.screenshot({path:'/home/claude/shots/privacy.png'}); 
 console.log('errors', errs.length?errs:'none'); await b.close(); })();
