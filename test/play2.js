// load a song and press play: in normal mode, and with the mixing switch left on
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const mix of ['0','1']){
  const p=await b.newPage({viewport:{width:375,height:667},hasTouch:true}); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(m=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('mixOthers',m); navigator.audioSession={type:'auto'};
    window.__starts=0; const o=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(){ if(this.buffer&&this.buffer.duration>5) window.__starts++; return o.apply(this,arguments); }; }, mix);
  await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file','hard112.wav');
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
  await p.click('#playBtn'); await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>({session:navigator.audioSession.type, ctx:__drum.ctx.state, playing:__drum.playing, songStarts:__starts, pos:+__drum.offset.toFixed(2), heard:document.getElementById('tCur').textContent, msg:document.getElementById('msg').textContent}));
  console.log('switch was', mix==='1'?'ON ':'OFF', JSON.stringify(r), '| errors', errs.length?errs:'none'); await p.close(); }
 await b.close(); })();
