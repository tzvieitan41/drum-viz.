// Corrections carry the sound numbers: open a song, correct a drum-track hit, correct a cymbal from the
// full-song pass, add a missed hit near an attack, then export and check every correction has 46 numbers.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:390,height:844}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('lang','en'); });
 await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file','test/hard112.wav');
 await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:300000});
 const r=await p.evaluate(async()=>{
   const S=__drum, ev=S.stemEvents||[];
   const snare=S.hits.find(h=>h.d===1&&h.t>3), cym=S.hits.find(h=>h.d>=7&&!h.x&&h.t>3);
   // pretend the person picked these and toggled a drum
   window.__pick=(t)=>{ openEdit(); ED.sel={t:t,ds:[]}; };
   __pick(snare.t); toggleDrum(0);
   let cymT=null; if(cym){ __pick(cym.t); toggleDrum(1); cymT=cym.t; }
   // a missed hit: an attack on the drum track with no hit drawn there
   const free=ev.find(e=>e.t>5 && !S.hits.some(h=>Math.abs(h.t-e.t)<0.03));
   let addT=null; if(free){ ED.sel={t:free.t,ds:[],added:true}; toggleDrum(4); addT=free.t; }
   closeEdit();
   let captured=null; const origCreate=URL.createObjectURL; URL.createObjectURL=function(bl){ captured=bl; return origCreate.call(URL,bl); };
   navigator.canShare=()=>false; document.getElementById('edShare').click();
   const txt=await captured.text(), d=JSON.parse(txt);
   return {events:ev.length, nCorr:d.corrections.length, version:d.version, withX:d.corrections.filter(c=>c.x&&c.x.length===46).length, cymT, addT, sizeKB:(txt.length/1024).toFixed(1)};
 });
 console.log(JSON.stringify(r), 'errors', errs.length?errs:'none'); await b.close(); })();
