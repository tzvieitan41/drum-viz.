// Opens the big snare screen, taps every zone, holds one finger (buzz) and two fingers (roll),
// and counts how many snare notes were started. Screenshots in portrait and landscape.
const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const errs=[]; const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});
 p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
 await p.addInitScript(()=>{ localStorage.setItem('introSeen','1'); localStorage.setItem('kitView','top');
   const AC=window.AudioContext; const orig=AudioBufferSourceNode.prototype.start; window.__starts=[];
   AudioBufferSourceNode.prototype.start=function(when,off,dur){ window.__starts.push({when:when||0, off:off||0, dur:dur||0, len:this.buffer&&this.buffer.duration}); return orig.apply(this,arguments); }; });
 await p.goto('http://localhost:8766/index.html'); await p.waitForTimeout(500);
 await p.click('#bigSnareBtn'); await p.waitForTimeout(800);
 const box=await (await p.$('#bsSvg')).boundingBox(); const cx=box.x+box.width/2, cy=box.y+box.height/2, R=box.width/2*98/120;
 const at=(fx,fy)=>({x:cx+fx*R, y:cy+fy*R});
 const res={};
 async function tap(name,fx,fy){ const q=at(fx,fy); const n0=await p.evaluate(()=>__starts.length);
   await p.evaluate(({x,y})=>{ const s=document.getElementById('bsSvg'); const o={pointerId:1,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}; s.dispatchEvent(new PointerEvent('pointerdown',o)); s.dispatchEvent(new PointerEvent('pointerup',o)); },q);
   await p.waitForTimeout(450); const r=await p.evaluate(n=>({n:__starts.length-n, art:document.getElementById('bsArt').textContent, last:__starts.slice(n).map(s=>+s.off.toFixed(2))}),n0); res[name]=r; }
 await tap('center',0,0); await tap('mid',0.45,0); await tap('edge',0,-0.7); await tap('ghost',-0.92,0); await tap('rim',0.75,-0.75); await tap('side',0,1.05); await tap('shot',-0.1,0.57);
 await p.screenshot({path:'test/bs-port.png'});
 // one finger held -> buzz
 let n0=await p.evaluate(()=>__starts.length); let q=at(0.1,0.1);
 await p.evaluate(({x,y})=>{ document.getElementById('bsSvg').dispatchEvent(new PointerEvent('pointerdown',{pointerId:5,clientX:x,clientY:y,bubbles:true,pointerType:'touch'})); },q);
 await p.waitForTimeout(1300); res.buzzArt=await p.evaluate(()=>document.getElementById('bsArt').textContent);
 await p.evaluate(({x,y})=>{ document.getElementById('bsSvg').dispatchEvent(new PointerEvent('pointerup',{pointerId:5,clientX:x,clientY:y,bubbles:true,pointerType:'touch'})); },q);
 res.buzzNotes=await p.evaluate(n=>__starts.length-n,n0); await p.waitForTimeout(300);
 // two fingers held -> roll, high on the drum (fast) then low (slow)
 for(const [nm,fy] of [['rollHigh',-0.5],['rollLow',0.5]]){ n0=await p.evaluate(()=>__starts.length); const a=at(-0.2,fy), c=at(0.2,fy);
   await p.evaluate(([a,c])=>{ const s=document.getElementById('bsSvg'); s.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,clientX:a.x,clientY:a.y,bubbles:true,pointerType:'touch'})); s.dispatchEvent(new PointerEvent('pointerdown',{pointerId:8,clientX:c.x,clientY:c.y,bubbles:true,pointerType:'touch'})); },[a,c]);
   await p.waitForTimeout(1000); const art=await p.evaluate(()=>document.getElementById('bsArt').textContent);
   await p.evaluate(([a,c])=>{ const s=document.getElementById('bsSvg'); s.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,clientX:a.x,clientY:a.y,bubbles:true})); s.dispatchEvent(new PointerEvent('pointerup',{pointerId:8,clientX:c.x,clientY:c.y,bubbles:true})); },[a,c]);
   await p.waitForTimeout(200); res[nm]={art, notesPerSec:await p.evaluate(n=>__starts.length-n,n0)}; }
 await p.waitForTimeout(400); n0=await p.evaluate(()=>__starts.length); await p.waitForTimeout(500); res.afterStop=await p.evaluate(n=>__starts.length-n,n0);
 await p.click('#bsClose'); res.closed=await p.evaluate(()=>document.getElementById('bigSnare').hidden);
 // kit snare zones (GarageBand style)
 { const kb=await (await p.$('#kit')).boundingBox(); const k=(x,y)=>({x:kb.x+(x-80)/400*kb.width, y:kb.y+(y-4)/270*kb.height});
   res.kit={};
   for(const [nm,x,y] of [['center',197,164],['edge',197+30,164],['rim',197-44,164-8],['side',197,164+41]]){ const q=k(x,y); const n0=await p.evaluate(()=>__starts.length);
     await p.evaluate(({x,y})=>{ const s=document.getElementById('kit'); const o={pointerId:3,clientX:x,clientY:y,bubbles:true,pointerType:'touch'}; s.dispatchEvent(new PointerEvent('pointerdown',o)); window.dispatchEvent(new PointerEvent('pointerup',o)); },q);
     await p.waitForTimeout(250); res.kit[nm]=await p.evaluate(n=>__starts.slice(n).map(s=>+s.off.toFixed(1)).join(','),n0); } }
 // long-press on the snare in the kit picture
 const kb=await (await p.$('#kit')).boundingBox(); const sx=kb.x+(197-80)/400*kb.width, sy=kb.y+(164-4)/270*kb.height;
 await p.evaluate(({x,y})=>{ document.getElementById('kit').dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,clientX:x,clientY:y,bubbles:true,pointerType:'touch'})); },{x:sx,y:sy});
 await p.waitForTimeout(700); res.longPressOpens=await p.evaluate(()=>!document.getElementById('bigSnare').hidden);
 await p.evaluate(()=>document.getElementById('bsClose').click());
 // landscape
 await p.setViewportSize({width:844,height:390}); await p.click('#bigSnareBtn'); await p.waitForTimeout(500); await p.screenshot({path:'test/bs-land.png'});
 await p.setViewportSize({width:390,height:844}); await p.evaluate(()=>document.getElementById('bsClose').click()); await p.screenshot({path:'test/bs-kit.png'});
 console.log(JSON.stringify(res,null,1)); console.log('errors', errs.length?errs:'none'); await b.close(); })();
