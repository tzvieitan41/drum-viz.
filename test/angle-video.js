// Angled view demo: run a song through the real pipeline, then grab the stage at 30 frames a second.
// usage: node test/angle-video.js file.wav outdir t0 seconds
const {chromium}=require('playwright');
(async()=>{
  const [file,out,t0s,durs]=process.argv.slice(2); const t0=+t0s, dur=+durs;
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','he'); localStorage.setItem('kitView','angle'); });
  await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file', file);
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:600000});
  const st=await p.$('#stage');
  for(let i=0;i<Math.round(dur*30);i++){
    await p.evaluate(x=>{ __drum.offset=x+__drum.syncMs/1000; }, t0+i/30); await p.waitForTimeout(34);
    await st.screenshot({path:`${out}/v${String(i).padStart(4,'0')}.png`}); }
  await b.close(); })();
