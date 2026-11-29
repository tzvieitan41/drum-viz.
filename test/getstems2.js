const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{ const br=await chromium.launch();
 for(const song of ['clean112','clean140']){ const p=await br.newPage(); await p.addInitScript(()=>localStorage.setItem('introSeen','1'));
  await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file',song+'.wav');
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:600000});
  const b64=await p.evaluate(()=>{ const b=__drum.stem, n=b.length, m=new Float32Array(n), a=b.getChannelData(0), c=b.getChannelData(1); for(let i=0;i<n;i++) m[i]=(a[i]+c[i])/2; let s=''; const u=new Uint8Array(m.buffer); for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); });
  fs.writeFileSync(song+'.stem.f32',Buffer.from(b64,'base64')); await p.close(); }
 await br.close(); })();
