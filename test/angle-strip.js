// Angled view: contact sheet of the animation (1/15 s steps) for a stretch of the made-up groove.
const {chromium}=require('playwright');
(async()=>{
  const out=process.argv[2]||'/home/claude/shots3', t0=+(process.argv[3]||6.7), n=+(process.argv[4]||16);
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(300);
  await p.evaluate(()=>{
    const P=60/112, hits=[], beats=[];
    for(let k=0;k<40;k++) beats.push(+(0.3+k*P).toFixed(3));
    for(let bar=0;bar<9;bar++){ const t0=0.3+bar*4*P;
      if(bar===0||bar===4) hits.push({t:t0,d:8,v:0.9});
      for(let e=0;e<8;e++){ const t=t0+e*P/2; if(bar===3&&e>=4) continue; if(!(bar===0&&e===0)&&!(bar===4&&e===0)) hits.push({t, d:(e===7&&bar%2)?3:2, v:e%2?0.55:0.8}); }
      hits.push({t:t0,d:0,v:0.95}); hits.push({t:t0+2*P,d:0,v:0.9}); hits.push({t:t0+2.5*P,d:0,v:0.7});
      if(bar!==3){ hits.push({t:t0+P,d:1,v:0.95}); hits.push({t:t0+3*P,d:1,v:0.95}); hits.push({t:t0+1.75*P,d:1,v:0.25}); }
      else { hits.push({t:t0+P,d:1,v:0.95}); [4,4,5,5,6,6,6,6].forEach((d,i)=>hits.push({t:t0+2*P+i*P/4,d,v:0.85})); }
    }
    hits.sort((a,b)=>a.t-b.t||a.d-b.d);
    __drum.hits=hits; __drum.beats=beats; __drum.bpm=112; __drum.duration=22; __drum.mode='buffer'; buildTimeline();
  });
  for(let i=0;i<n;i++){ await p.evaluate(x=>{ __drum.offset=x+__drum.syncMs/1000; resetPointers(); }, t0+i/15); await p.waitForTimeout(50);
    await (await p.$('#kit3')).screenshot({path:`${out}/s${String(i).padStart(2,'0')}.png`}); }
  await b.close(); })();
