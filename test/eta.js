// Time-left line: feed the waiting screen a stage that moves evenly for 120 s and read what it says.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage();
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
 await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(400);
 const out=await p.evaluate(()=>{ let fake=0; const real=performance.now.bind(performance); performance.now=()=>fake; const res=[];
   __drum.loading=true; __drum.ov={};
   overlay(true,'stage',0.05);
   for(let s=1;s<=120;s++){ fake=s*1000; overlay(true,'stage',0.05+0.9*s/120); if(s%15===0||s===3||s===110||s===116) res.push(s+'s → '+(document.getElementById('ovEta').textContent||'(nothing)')+' | real '+(120-s)+'s'); }
   overlay(false); performance.now=real; return res; });
 out.forEach(l=>console.log(l)); await b.close(); })();
