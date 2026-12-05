// Angled view: default view, switching and remembering it, taps on the drawn kit (name, snare zones,
// long press = big snare, correcting a hit), the lane, layouts without page scroll, and the English labels.
const {chromium}=require('playwright');
const groove=()=>{ const P=60/112, hits=[], beats=[]; for(let k=0;k<40;k++) beats.push(+(0.3+k*P).toFixed(3));
  for(let k=0;k<64;k++){ const t=+(0.3+k*P/2).toFixed(4); hits.push({t,d:2,v:0.7}); if(k%4==0) hits.push({t,d:0,v:0.9}); if(k%4==2) hits.push({t,d:1,v:0.9}); }
  hits.sort((a,b)=>a.t-b.t||a.d-b.d); __drum.hits=hits; __drum.beats=beats; __drum.bpm=112; __drum.duration=20; __drum.mode='buffer'; buildTimeline(); enableControls(true); __drum.offset=2.31; resetPointers(); };
(async()=>{
  const b=await chromium.launch(); let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ if(!sessionStorage.getItem('x')){ sessionStorage.setItem('x','1'); localStorage.clear(); } localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>document.getElementById('stage').classList.contains('angle') && K3.on), 'angled view is the default');
  ok(await p.$eval('#kit',e=>getComputedStyle(e).display==='none') && await p.$eval('#kit3',e=>e.getBoundingClientRect().height>200), 'top view hidden, angled kit shown');
  ok((await p.textContent('#viewBtn span'))==='מלמעלה', 'button offers the top view');
  await p.evaluate(groove); await p.waitForTimeout(150);
  const px=await p.evaluate(()=>{ const c=document.getElementById('kit3'), x=c.getContext('2d').getImageData(c.width/2|0,c.height/2|0,1,1).data, l=document.getElementById('lane'), y=l.getContext('2d').getImageData(0,0,l.width,l.height).data; let lit=0; for(let i=0;i<y.length;i+=4) if(y[i]+y[i+1]+y[i+2]>300) lit++; return {kit:x[0]+x[1]+x[2], lane:lit}; });
  ok(px.kit>30 && px.lane>200, 'kit and lane are drawn ('+JSON.stringify(px)+')');
  // taps on the drawn kit
  const at=async id=>p.evaluate(id=>{ const r=document.getElementById('kit3').getBoundingClientRect(), q=K3.proj(K3.KIT[id].c); return [r.left+q[0], r.top+q[1]]; }, id);
  let [x,y]=await at('ride'); await p.mouse.click(x,y); await p.waitForTimeout(80);
  ok((await p.textContent('#drumName span'))==='רייד', 'tap on the ride names it');
  [x,y]=await at('snare'); await p.mouse.click(x,y); await p.waitForTimeout(80);
  ok((await p.textContent('#drumName span'))==='סנר' && await p.evaluate(()=>GEOM.snare.tapT>0), 'tap on the snare plays it');
  await p.mouse.move(x,y); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up();
  ok(await p.$eval('#bigSnare',e=>!e.hidden), 'long press on the snare opens the big snare'); await p.click('#bsDone').catch(()=>p.evaluate(()=>closeBigSnare())); await p.waitForTimeout(100);
  // correcting: with the editor open, tapping the floor tom adds it to the selected hit
  await p.click('#editBtn'); await p.waitForTimeout(150);
  const selT=await p.evaluate(()=>ED.sel&&ED.sel.t);
  [x,y]=await at('ft'); await p.mouse.click(x,y); await p.waitForTimeout(80);
  ok(selT!=null && await p.evaluate(t=>__drum.hits.some(h=>Math.abs(h.t-t)<0.025&&h.d===6), selT), 'tap in the editor adds a floor tom to the selected hit');
  await p.click('#edDone').catch(()=>p.evaluate(()=>closeEdit()));
  // switch and remember
  await p.click('#viewBtn'); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>!K3.on && localStorage.getItem('kitView')==='top' && getComputedStyle(document.getElementById('kit')).display!=='none'), 'switches to the top view and remembers it');
  await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!K3.on), 'top view kept after reload');
  await p.click('#viewBtn'); await p.waitForTimeout(100);
  ok(await p.evaluate(()=>K3.on && localStorage.getItem('kitView')==='angle'), 'back to the angled view');
  await p.click('#langBtn'); await p.waitForTimeout(100);
  ok((await p.textContent('#viewBtn span'))==='Top', 'English label');
  await p.click('#langBtn');
  ok(errs.length===0, 'no page errors '+errs.join('|'));
  await p.close();
  // layouts: no page scroll on a small phone, landscape fills the side
  for(const [W,H,n] of [[375,667,'SE portrait'],[390,844,'14 portrait'],[430,932,'Pro Max portrait'],[667,375,'SE landscape'],[844,390,'14 landscape']]){
    const hgt={};
    for(const view of ['top','angle']){
      const q=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
      await q.addInitScript(v=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); localStorage.setItem('kitView',v); }, view);
      await q.goto('http://localhost:8766/index.html'); await q.waitForTimeout(250); await q.evaluate(groove); await q.waitForTimeout(100);
      hgt[view]=await q.evaluate(()=>{ const k=document.getElementById(K3.on?'kit3':'kit').getBoundingClientRect(), l=document.getElementById('lane').getBoundingClientRect(), s=document.getElementById('stage').getBoundingClientRect();
        return {h:document.documentElement.scrollHeight, wide:document.documentElement.scrollWidth>innerWidth, kit:Math.round(k.width)+'x'+Math.round(k.height), lane:Math.round(l.height), inside:!K3.on||l.bottom<=s.bottom+1}; });
      await q.close();
    }
    const A=hgt.angle, T=hgt.top;
    ok(!A.wide && A.inside && A.h<=Math.max(H, T.h)+6, n+': kit '+A.kit+', lane '+A.lane+'px, page height '+A.h+' (top view '+T.h+', screen '+H+')');
  }
  await b.close(); console.log(fails? fails+' FAILED' : 'all passed'); process.exit(fails?1:0); })();
