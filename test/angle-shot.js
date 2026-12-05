// Angled view: freeze a made-up groove at a few moments and screenshot the stage (kit + lane).
// usage: node test/angle-shot.js [outdir] [width] [height]
const {chromium}=require('playwright');
(async()=>{
  const out=process.argv[2]||'/home/claude/shots3', W=+(process.argv[3]||390), H=+(process.argv[4]||844);
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(400);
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
  const P=60/112, times=[0.3+0.02, 0.3+P*0.5-0.12, 0.3+4*P*3+2*P+0.03, 0.3+4*P*3+2*P+5*P/4+0.04, 0.3+4*P*3+2*P+7*P/4-0.08, 0.3+4*P*1+P+0.01];
  for(let i=0;i<times.length;i++){ await p.evaluate(x=>{ __drum.offset=x+__drum.syncMs/1000; resetPointers(); }, times[i]); await p.waitForTimeout(120);
    await (await p.$('#stage')).screenshot({path:`${out}/a${i}.png`}); }
  await p.screenshot({path:`${out}/page.png`});
  console.log('errors:', errs.length? errs.join(' | ') : 'none');
  await b.close(); })();
