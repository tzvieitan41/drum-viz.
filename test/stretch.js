// The slow-down engine on its own: a 440 Hz tone must stay 440 Hz, the length must grow by 1/rate,
// and a click at time t must come out at t/rate (that is what keeps the kit in sync).
const fs=require('fs'), vm=require('vm');
const src=fs.readFileSync(__dirname+'/../app.js','utf8'), m=src.match(/var STRETCH_SRC = (function\(\)\{[\s\S]*?\n\};)/);
const sr=44100, n=sr*4, L=new Float32Array(n), R=new Float32Array(n);
for(let i=0;i<n;i++){ L[i]=0.3*Math.sin(2*Math.PI*440*i/sr); R[i]=L[i]; }
const clicks=[0.5,0.83,1.17,1.5,1.91,2.26,2.6,3.05,3.4]; clicks.forEach(c=>{ const s=Math.round(c*sr); for(let k=0;k<200;k++){ L[s+k]+=0.9*Math.exp(-k/30)*(k%2?1:-1); R[s+k]=L[s+k]; } });
for(const rate of [0.9,0.75,0.6,0.5]){
  let out=null; const ctx={self:{postMessage:(msg)=>{ if(msg.type==='done') out=msg; }}, Math, Float32Array};
  vm.createContext(ctx); vm.runInContext('('+m[1].slice(0,-1)+')()', ctx);
  const t0=Date.now(); ctx.self.onmessage({data:{L:L.slice(),R:R.slice(),rate,sr}}); const ms=Date.now()-t0;
  const o=out.L; let zc=0; const a=Math.round(0.3*sr/rate), b=Math.round(0.9*sr/rate); for(let i=a+1;i<b;i++) if(o[i-1]<0&&o[i]>=0) zc++;
  const hz=zc/((b-a)/sr);
  const found=clicks.map(c=>{ const exp=c/rate, s=Math.round((exp-0.08)*sr), e=Math.round((exp+0.08)*sr); let best=0,bi=s; for(let i=s;i<e;i++){ const v=Math.abs(o[i]-0.3*Math.sin(0)); if(Math.abs(o[i])>best){best=Math.abs(o[i]);bi=i;} } return (bi/sr-exp)*1000; });
  const mean=found.reduce((a,b)=>a+b,0)/found.length, sd=Math.sqrt(found.reduce((a,b)=>a+(b-mean)**2,0)/found.length);
  console.log(`rate ${rate}: length ${(o.length/sr).toFixed(2)}s (expected ${(n/sr/rate).toFixed(2)}), tone ${hz.toFixed(1)} Hz, clicks off by mean ${mean.toFixed(1)} ms (spread ${sd.toFixed(1)}), ${ms} ms for 4 s`);
}
