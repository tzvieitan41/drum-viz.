// How clean is "drums only"? Compare raw separated track and gated track with the true drums.
const {chromium}=require('playwright'); const fs=require('fs');
function readWav(f){ const b=fs.readFileSync(f); const n=(b.length-44)/2, x=new Float32Array(n); for(let i=0;i<n;i++) x[i]=b.readInt16LE(44+2*i)/32768; return x; }
(async()=>{ const br=await chromium.launch();
 for(const song of ['clean112','clean140']){
  const p=await br.newPage(); await p.addInitScript(()=>localStorage.setItem('introSeen','1'));
  await p.goto('http://localhost:8766/index.html'); await p.setInputFiles('#file',song+'.wav');
  await p.waitForFunction(()=>__drum.hits.length>0&&document.getElementById('overlay').hidden,{timeout:600000});
  const got=await p.evaluate(async()=>{ const t0=performance.now(); const cl=await cleanDrumBuffer(); const ms=Math.round(performance.now()-t0); const enc=b=>{ const n=b.length, m=new Float32Array(n), a=b.getChannelData(0), c=b.getChannelData(1); for(let i=0;i<n;i++) m[i]=(a[i]+c[i])/2; let s=''; const u=new Uint8Array(m.buffer); for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
    return {raw:enc(__drum.stem), clean:enc(cl), ms}; }); console.log(song, "cleaning took", got.ms, "ms");
  const ref=readWav(song+'.drums.wav'), dec=b=>new Float32Array(Buffer.from(b,'base64').buffer.slice(0));
  const W=1024, n=ref.length, frames=Math.floor(n/W);
  const e=x=>{ const o=new Float64Array(frames); for(let f=0;f<frames;f++){ let s=0; for(let i=f*W;i<(f+1)*W;i++) s+=x[i]*x[i]; o[f]=s; } return o; };
  const er=e(ref), peak=Math.max(...er);
  const quiet=[...er].map((v,i)=>v<peak*1e-5?i:-1).filter(i=>i>=0);   // windows where the real drums are silent
  const loud=[...er].map((v,i)=>v>peak*1e-3?i:-1).filter(i=>i>=0);    // windows with drum sound
  for(const [name,b64] of [['raw separated',got.raw],['cleaned',got.clean]]){
    const x=dec(b64), ex=e(x);
    const gap=quiet.reduce((a,i)=>a+ex[i],0)/quiet.length, on=loud.reduce((a,i)=>a+ex[i],0)/loud.length, onRef=loud.reduce((a,i)=>a+er[i],0)/loud.length;
    // scale-invariant SDR against the true drums
    let dot=0, rr=0; const m=Math.min(x.length,n); for(let i=0;i<m;i++){ dot+=x[i]*ref[i]; rr+=ref[i]*ref[i]; } const a=dot/rr; let sig=0, err=0; for(let i=0;i<m;i++){ const s=a*ref[i]; sig+=s*s; err+=(x[i]-s)*(x[i]-s); }
    console.log(song.padEnd(9), name.padEnd(14), '| leak between hits (vs drum level):', (10*Math.log10(gap/on)).toFixed(1)+' dB', '| drum level kept:', (10*Math.log10(on/onRef)).toFixed(1)+' dB', '| SDR vs true drums:', (10*Math.log10(sig/err)).toFixed(1)+' dB');
  }
  await p.close(); }
 await br.close(); })();
