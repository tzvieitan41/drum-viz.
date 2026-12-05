// Main screen: before a song only the picker shows; after, the player sits under the kit, the picker is a small
// "another song" button; settings open from the gear (portrait header, landscape stage) and hold sync + mixing; skip ±5 s.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch(); let fails=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) fails++; };
  const p=await b.newPage({viewport:{width:390,height:844}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); });
  await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(300);
  const vis=s=>p.$eval(s,e=>!!(e.offsetWidth||e.offsetHeight));
  ok(!(await vis('.transport')) && !(await vis('.progress')) && await vis('.file'), 'no song: only the picker, no empty player');
  ok(!(await vis('#sync')) && !(await vis('#mixRow')), 'sync and mixing are not on the main screen');
  await p.click('#setBtn'); ok(await vis('#sync') && await vis('#mixRow') && await vis('#calBtn'), 'settings hold sync, calibration and mixing');
  await p.click('#setDone'); ok(!(await vis('#setSheet')), 'settings close');
  await p.setInputFiles('#file','test/hard112.wav');
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
  const order=await p.evaluate(()=>{ const y=s=>document.querySelector(s).getBoundingClientRect().top; return {kit:y('#stage'), seek:y('.progress'), play:y('.transport'), tools:y('#practice'), pick:y('.file')}; });
  ok(order.kit<order.seek && order.seek<order.play && order.play<order.tools && order.tools<order.pick, 'song open: player right under the kit, picker below '+JSON.stringify(order));
  ok((await p.textContent('.file [data-i18n]'))==='שיר אחר', 'picker says "another song"');
  ok(await vis('#editBtn') && (await p.textContent('#editBtn'))?.includes('תיקון'), 'fix tool is labelled, next to speed and loop');
  await p.evaluate(()=>{ __drum.offset=10; }); await p.click('#fwdBtn'); const f=await p.evaluate(()=>__drum.offset);
  await p.click('#backBtn'); await p.click('#backBtn'); const bk=await p.evaluate(()=>__drum.offset);
  ok(Math.abs(f-15)<0.01 && Math.abs(bk-5)<0.01, 'skip: 10 → '+f+' → '+bk);
  const xs=await p.evaluate(()=>[document.getElementById('backBtn').getBoundingClientRect().left, document.getElementById('fwdBtn').getBoundingClientRect().left]);
  ok(xs[0]<xs[1], 'back is on the left, forward on the right (like the seek bar), also in Hebrew');
  await p.setViewportSize({width:844,height:390}); await p.waitForTimeout(200);
  ok(await vis('#setBtn2') && !(await vis('#setBtn')), 'landscape: the gear is on the stage');
  await p.click('#setBtn2'); ok(await vis('#sync'), 'landscape: settings open with sync');
  ok(errs.length===0, 'no page errors '+errs.join('|'));
  await b.close(); console.log(fails? fails+' FAILED':'all passed'); process.exit(fails?1:0); })();
