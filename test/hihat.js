// Hi-hat: center = closed, edge = open (rings, drawn open), left foot = pedal (closes and cuts the ring),
// in both views, plus the editor (edge marks "open"). Run from the repo root with the local server up.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(); let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
  for(const view of ['angle','top']){
    const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
    const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(v=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); localStorage.setItem('kitView',v); }, view);
    await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(400);
    const pts=await p.evaluate(view=>{
      if(view==='angle'){ const r=document.getElementById('kit3').getBoundingClientRect(), o=K3.KIT.hh, P=K3.HH_PEDAL;
        const at=q=>{ const s=K3.proj(q); return [r.left+s[0], r.top+s[1]]; };
        return {center:at(o.c), edge:at([o.c[0]-o.a[0]*o.r*0.85, o.c[1]-o.a[1]*o.r*0.85, o.c[2]-o.a[2]*o.r*0.85]),
                pedal:at([(P.heel[0]+P.toe[0])/2, (P.heel[1]+P.toe[1])/2, 8])}; }
      const svg=document.getElementById('kit'), m=svg.getScreenCTM(), g=GEOM.hh;
      const at=(x,y)=>{ const q=svg.createSVGPoint(); q.x=x; q.y=y; const s=q.matrixTransform(m); return [s.x,s.y]; };
      const f=document.querySelector('#footL .shoe').getBoundingClientRect();
      return {center:at(g.cx,g.cy), edge:at(g.cx-g.rx*0.82,g.cy), pedal:[f.left+f.width/2, f.top+f.height*0.4]};
    }, view);
    const name=()=>p.textContent('#drumName span');
    await p.mouse.click(...pts.center); await p.waitForTimeout(250);
    ok((await name())==='היי-האט סגור' && await p.evaluate(()=>hatTapOpen()===0), view+': center plays it closed');
    await p.mouse.click(...pts.edge); await p.waitForTimeout(300);
    ok((await name())==='היי-האט פתוח' && await p.evaluate(()=>hatTapOpen()>0.9 && !!__drum.hhRing), view+': edge plays it open, drawn open, ringing');
    await p.mouse.click(...pts.pedal); await p.waitForTimeout(250);
    ok((await name())==='היי-האט ברגל' && await p.evaluate(()=>hatTapOpen()===0 && !__drum.hhRing), view+': left foot closes it and cuts the ring');
    await p.mouse.click(...pts.edge); await p.waitForTimeout(250); await p.mouse.click(...pts.center); await p.waitForTimeout(250);
    ok(await p.evaluate(()=>!__drum.hhRing && hatTapOpen()===0), view+': a closed hit also cuts the ring');
    await p.waitForTimeout(100); await p.mouse.click(...pts.edge); await p.waitForTimeout(1900);
    ok(await p.evaluate(()=>hatTapOpen()===0), view+': drawn closed again once the sound has rung out');
    // the editor: edge marks the selected hit as open hi-hat
    await p.evaluate(()=>{ const hits=[]; for(let k=0;k<16;k++) hits.push({t:0.5+k*0.25,d:0,v:0.9}); __drum.hits=hits; __drum.duration=8; __drum.mode='buffer'; buildTimeline(); enableControls(true); __drum.offset=1.0; });
    await p.click('#editBtn'); await p.waitForTimeout(200);
    const selT=await p.evaluate(()=>ED.sel&&ED.sel.t);
    await p.mouse.click(...pts.edge); await p.waitForTimeout(150);
    ok(await p.evaluate(t=>__drum.hits.some(h=>Math.abs(h.t-t)<0.025&&h.d===3), selT), view+': in the editor the edge marks an open hi-hat');
    ok(errs.length===0, view+': no page errors '+errs.join('|'));
    await p.close();
  }
  await b.close(); console.log(fails? fails+' FAILED' : 'all passed'); process.exit(fails?1:0); })();
