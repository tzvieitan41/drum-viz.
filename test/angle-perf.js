// Angled view: layouts (portrait, small phone, landscape, English) + render cost per frame + tap hit-testing.
const {chromium}=require('playwright');
(async()=>{
  const out=process.argv[2]||'/home/claude/shots3';
  const b=await chromium.launch();
  for(const [name,W,H,lang] of [['se',375,667,'he'],['land',844,390,'he'],['en',390,844,'en']]){
    const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(l=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang',l); }, lang);
    await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(300);
    await p.evaluate(()=>{ const P=60/112, hits=[], beats=[]; for(let k=0;k<40;k++) beats.push(0.3+k*P);
      for(let k=0;k<64;k++){ const t=0.3+k*P/2; hits.push({t,d:2,v:0.7}); if(k%4==0) hits.push({t,d:0,v:0.9}); if(k%4==2) hits.push({t,d:1,v:0.9}); }
      __drum.hits=hits; __drum.beats=beats; __drum.bpm=112; __drum.duration=20; __drum.mode='buffer'; buildTimeline(); __drum.offset=2.31; resetPointers(); });
    await p.waitForTimeout(150);
    await p.screenshot({path:`${out}/L-${name}.png`});
    const ms=await p.evaluate(()=>{ const t0=performance.now(); for(let i=0;i<200;i++) K3.render(2+i/60); return (performance.now()-t0)/200; });
    const doc=await p.evaluate(()=>({sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, sh:document.documentElement.scrollHeight, ch:document.documentElement.clientHeight}));
    // tap test: project each drum's center and pick it back
    const picks=await p.evaluate(()=>{ const r=document.getElementById('kit3').getBoundingClientRect(), res={};
      ['snare','t1','t2','ft','hh','c1','ride','c2'].forEach(id=>{ const q=K3.proj(K3.KIT[id].c); const h=K3.pick(r.left+q[0], r.top+q[1]); res[id]=h&&h.id; }); return res; });
    console.log(name, 'ms/frame', ms.toFixed(2), 'doc', JSON.stringify(doc), 'picks', JSON.stringify(picks), 'errors', errs.join('|')||'none');
    await p.close();
  }
  await b.close(); })();
