'use strict';
// ---------------- the angled view ----------------
// A wood-and-chrome kit drawn in code from real 3D positions, seen from behind and above the drummer, so
// every stick visibly rises and falls; under it, a lane of the coming hits in each drum's color.
// Units are centimetres: x = the drummer's right, y = away from the drummer, z = up from the floor.
var K3 = (function(){
var D2R = Math.PI/180;
function add(a,b){ return [a[0]+b[0], a[1]+b[1], a[2]+b[2]]; }
function sub(a,b){ return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function mul(a,s){ return [a[0]*s, a[1]*s, a[2]*s]; }
function dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
function cross(a,b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function unit(a){ var l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l, a[1]/l, a[2]/l]; }
function rot(v, ax, ang){ // Rodrigues: v turned by ang around unit axis ax
  var c=Math.cos(ang), s=Math.sin(ang), k=dot(ax,v), x=cross(ax,v);
  return [v[0]*c+x[0]*s+ax[0]*k*(1-c), v[1]*c+x[1]*s+ax[1]*k*(1-c), v[2]*c+x[2]*s+ax[2]*k*(1-c)];
}
function clamp(x,a,b){ return x<a?a:x>b?b:x; }

// ---------- the kit (sizes of a real 5-piece kit: 22" kick, 14" snare, 10/12/16" toms) ----------
// n = the direction the head faces; toms lean toward the drummer and slightly inward
function facing(towardMe, inward){ return unit([Math.sin(inward*D2R), -Math.sin(towardMe*D2R), Math.cos(towardMe*D2R)]); }
var KIT = {
  kick: {kind:'kick', c:[4,38,28],   r:27.5, depth:44, n:[0,-1,0]},
  snare:{kind:'drum', c:[-20,8,62],  r:17.8, depth:18, n:facing(5,2), metal:1, lugs:10},
  t1:   {kind:'drum', c:[-13,50,80], r:12.7, depth:20, n:facing(22,9), lugs:6},
  t2:   {kind:'drum', c:[19,52,80],  r:15.2, depth:23, n:facing(22,-9), lugs:6},
  ft:   {kind:'drum', c:[46,12,58],  r:20.3, depth:40, n:facing(2,-2), lugs:8, legs:1},
  hh:   {kind:'hh',   c:[-50,18,80], r:17.8, n:facing(4,0)},
  c1:   {kind:'cym',  c:[-40,64,112],r:22.9, n:facing(16,14)},
  ride: {kind:'cym',  c:[58,58,94],  r:27,   n:facing(9,-8)},
  c2:   {kind:'cym',  c:[80,90,114], r:22.9, n:facing(16,-16)}
};
var IDS = ['kick','snare','t1','t2','ft','hh','c1','ride','c2'];
// each drum's color, shared by its glow in the kit and its notes in the lane
var ACC = {kick:'#ff4f7a', snare:'#4fa8ff', hh:'#f4c542', t1:'#3fdc8f', t2:'#22c7c9', ft:'#a37bff', ride:'#ff9a3c', c1:'#fff0b5', c2:'#ffd0a0'};
var KICK_PEDAL = {heel:[4,-2,2], toe:[4,26,10], pivot:[4,35,10], beat:[4,37.2,31]};
var HH_PEDAL = {heel:[-44,-6,2], toe:[-44,20,10]};
// where each hand strikes each drum, in the head's own plane (x across, y away from the drummer), cm
var STRIKE = {
  L:{1:[-5,-3], 2:[7,-12], 3:[7,-12], 4:[-2,-2], 5:[-3,-3], 6:[-4,-4], 7:[-8,-15], 8:[2,-18], 9:[-5,-18]},
  R:{1:[5,0],   2:[8,-12], 3:[8,-12], 4:[3,-2],  5:[3,-3],  6:[4,-3],  7:[-6,-14], 8:[3,-19], 9:[-4,-18]}
};
// the hands work out to the sides (elbows out), so each stick comes in at an angle, not straight from the camera
var SHOULDER = {L:[-50,-34,100], R:[42,-36,100]};
var EL3 = ['kick','snare','hh','hh','t1','t2','ft','ride','c1','c2'];

// head basis: a = across (to the right), b = in the head's plane away from the drummer (up, for the kick)
IDS.forEach(function(id){ var o=KIT[id], ref=Math.abs(o.n[2])>0.5?[0,1,0]:[0,0,1];
  o.a = Math.abs(o.n[2])>0.5 ? unit(cross(ref,o.n)) : unit(cross(o.n,ref));
  if(o.a[0]<0) o.a=mul(o.a,-1);
  o.b = unit(cross(o.n,o.a)); if(Math.abs(o.n[2])>0.5 && o.b[1]<0) o.b=mul(o.b,-1); if(Math.abs(o.n[2])<=0.5 && o.b[2]<0) o.b=mul(o.b,-1);
});
function onHead(id, x, y, up){ var o=KIT[id]; return add(add(add(o.c, mul(o.a,x)), mul(o.b,y)), mul(o.n, up||0)); }
function hitPoint(k, d){
  var id=EL3[d], s=STRIKE[k][d]||[0,0], up=0.6;
  if(id==='hh') return add(onHead('hh', s[0], s[1], 0), [0,0,1.2]);
  return onHead(id, s[0], s[1], up);
}
function restPoint(k){ return k==='L' ? add(hitPoint('L',1),[2,-4,9]) : add(hitPoint('R',2),[4,-3,9]); }
var POSE3 = {hit:hitPoint, rest:restPoint};

// ---------- camera ----------
var CAM = {pos:[2,-128,176], at:[4,40,54]};
var fw, rt, upv, VW={s:1, ox:0, oy:0};
(function(){ fw=unit(sub(CAM.at,CAM.pos)); rt=unit(cross(fw,[0,0,1])); upv=cross(rt,fw); })();
function proj(p){ var d=sub(p,CAM.pos), zc=dot(d,fw); return [VW.ox+VW.s*dot(d,rt)/zc, VW.oy-VW.s*dot(d,upv)/zc, zc]; }
function ring(c, a, b, r, n, a0, a1){ var out=[]; a0=a0||0; a1=a1===undefined?2*Math.PI:a1;
  for(var i=0;i<=n;i++){ var f=a0+(a1-a0)*i/n; out.push(proj(add(c, add(mul(a,r*Math.cos(f)), mul(b,r*Math.sin(f)))))); } return out; }
function poly(c, pts, close){ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(var i=1;i<pts.length;i++) c.lineTo(pts[i][0],pts[i][1]); if(close) c.closePath(); }
function hull(P){ // monotone chain
  P=P.slice().sort(function(p,q){ return p[0]-q[0]||p[1]-q[1]; });
  function cr(o,a,b){ return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); }
  var lo=[],up=[],i;
  for(i=0;i<P.length;i++){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],P[i])<=0) lo.pop(); lo.push(P[i]); }
  for(i=P.length-1;i>=0;i--){ while(up.length>=2&&cr(up[up.length-2],up[up.length-1],P[i])<=0) up.pop(); up.push(P[i]); }
  up.pop(); lo.pop(); return lo.concat(up);
}
// affine map of the unit circle onto a disc (for gradients drawn in the disc's own plane)
function discT(c, a, b, r){ var p0=proj(c), pa=proj(add(c,mul(a,r))), pb=proj(add(c,mul(b,r)));
  return [pa[0]-p0[0], pa[1]-p0[1], pb[0]-p0[0], pb[1]-p0[1], p0[0], p0[1]]; }
function pxPerCm(p){ return VW.s/dot(sub(p,CAM.pos),fw); }

// ---------- materials ----------
var WOOD = [[0,'#22120a'],[0.12,'#4f2a12'],[0.3,'#94521f'],[0.4,'#c8783a'],[0.45,'#f2c28a'],[0.5,'#c27434'],[0.66,'#8a4a1c'],[0.86,'#4a2610'],[1,'#1e0f06']];
var CHROME = [[0,'#50565e'],[0.16,'#e7ebef'],[0.3,'#8f979f'],[0.46,'#fbfcfd'],[0.62,'#7a828b'],[0.8,'#d0d5db'],[1,'#454a51']];
var STEEL = [[0,'#3e434a'],[0.2,'#cfd5dc'],[0.38,'#7d858e'],[0.5,'#f4f6f8'],[0.6,'#949ca5'],[0.82,'#c3c9cf'],[1,'#33373d']];
function lin(c, x0,y0,x1,y1, stops){ var g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(function(s){ g.addColorStop(s[0],s[1]); }); return g; }
function across(c, pts, axis, stops){ // gradient across a shape, perpendicular to its (screen) axis
  var nx=-axis[1], ny=axis[0], l=Math.hypot(nx,ny)||1; nx/=l; ny/=l;
  var mn=1e9, mx=-1e9, cx=0, cy=0; pts.forEach(function(p){ var s=p[0]*nx+p[1]*ny; if(s<mn) mn=s; if(s>mx) mx=s; cx+=p[0]; cy+=p[1]; });
  cx/=pts.length; cy/=pts.length; var s0=cx*nx+cy*ny;
  return lin(c, cx+nx*(mn-s0), cy+ny*(mn-s0), cx+nx*(mx-s0), cy+ny*(mx-s0), stops);
}
function tube(c, a, b, w, dark){ // a chrome tube between two projected points
  c.lineCap='round';
  c.strokeStyle=dark||'#2a2e34'; c.lineWidth=w+1.2; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.stroke();
  c.strokeStyle='#9aa3ad'; c.lineWidth=w; c.stroke();
  c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=Math.max(0.6,w*0.32); c.beginPath(); c.moveTo(a[0]-w*0.18,a[1]); c.lineTo(b[0]-w*0.18,b[1]); c.stroke();
}
function tube3(c, A, B, cm){ var pa=proj(A), pb=proj(B); tube(c, pa, pb, Math.max(1.2, cm*pxPerCm(add(mul(add(A,B),0.5),[0,0,0])))); }

// ---------- canvases ----------
var cv, ctx, lane, lctx, W=0, H=0, LW=0, LH=0, DPR=1, BG=null, SPR={}, ready=false;
function makeCanvas(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w*DPR)); c.height=Math.max(1,Math.round(h*DPR)); var x=c.getContext('2d'); x.setTransform(DPR,0,0,DPR,0,0); return {c:c, x:x}; }

function fit(){
  // project with a unit scale, then scale and center the kit in the canvas (room at the top for the name)
  VW={s:1, ox:0, oy:0};
  var pts=[];
  IDS.forEach(function(id){ var o=KIT[id];
    pts=pts.concat(ring(o.c,o.a,o.b,o.r,16));
    if(o.depth) pts=pts.concat(ring(sub(o.c,mul(o.n,o.depth)),o.a,o.b,o.r,16));
    if(o.kind!=='kick') pts.push(proj([o.c[0],o.c[1],0]));
  });
  pts.push(proj(KICK_PEDAL.heel), proj(HH_PEDAL.heel));
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; pts.forEach(function(p){ x0=Math.min(x0,p[0]); x1=Math.max(x1,p[0]); y0=Math.min(y0,p[1]); y1=Math.max(y1,p[1]); });
  var top=Math.min(40, H*0.14), bot=6, side=8;
  var s=Math.min((W-2*side)/(x1-x0), (H-top-bot)/(y1-y0));
  VW={s:s, ox:W/2-s*(x0+x1)/2, oy:top+(H-top-bot)/2-s*(y0+y1)/2};
}

// ---------- background: floor, rug, contact shadows and all the stands ----------
function drawBG(){
  var b=makeCanvas(W,H), c=b.x;
  var g=c.createLinearGradient(0,0,0,H); g.addColorStop(0,'#07080b'); g.addColorStop(0.35,'#101218'); g.addColorStop(1,'#0b0c10'); c.fillStyle=g; c.fillRect(0,0,W,H);
  // a soft spotlight on the kit
  var cc=proj([6,40,0]); var sg=c.createRadialGradient(cc[0],cc[1]-H*0.15,10,cc[0],cc[1]-H*0.1,Math.max(W,H)*0.75);
  sg.addColorStop(0,'rgba(255,214,160,.10)'); sg.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=sg; c.fillRect(0,0,W,H);
  // rug
  var rp=[]; for(var i=0;i<=72;i++){ var f=i/72*2*Math.PI; rp.push(proj([6+112*Math.cos(f), 30+86*Math.sin(f), 0])); }
  poly(c, rp, true); var rc=proj([6,30,0]);
  var rg=c.createRadialGradient(rc[0],rc[1],5,rc[0],rc[1],W*0.6); rg.addColorStop(0,'#2b1b17'); rg.addColorStop(0.7,'#1d1311'); rg.addColorStop(1,'#120c0b');
  c.fillStyle=rg; c.fill(); c.strokeStyle='rgba(120,80,60,.25)'; c.lineWidth=1; c.stroke();
  // contact shadows
  function shadow(x,y,rx,ry,a){ var sp=[]; for(var i=0;i<=36;i++){ var f=i/36*2*Math.PI; sp.push(proj([x+rx*Math.cos(f), y+ry*Math.sin(f), 0])); }
    var p=proj([x,y,0]), rr=Math.max(rx,ry)*pxPerCm([x,y,0]); var gg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],rr); gg.addColorStop(0,'rgba(0,0,0,'+a+')'); gg.addColorStop(1,'rgba(0,0,0,0)');
    poly(c, sp, true); c.fillStyle=gg; c.fill(); }
  shadow(4,60,34,30,0.75); shadow(-20,8,24,24,0.55); shadow(46,12,28,26,0.65); shadow(-50,18,24,22,0.5); shadow(-40,68,26,22,0.4); shadow(58,62,26,22,0.4); shadow(80,94,24,20,0.35);
  // stands: tripods and poles (the drums and cymbals are drawn over them)
  function tripod(x,y,top,spread){ var hub=[x,y,14]; [0,120,240].forEach(function(a){ var f=(a+30)*D2R; tube3(c,[x+spread*Math.cos(f), y+spread*Math.sin(f), 0], hub, 1.6); }); tube3(c,[x,y,0],[x,y,top],2.2); }
  tripod(-40,70,104,26); tripod(58,64,86,28); tripod(80,96,106,26);
  tripod(-50,22,0.1,24); tube3(c,[-50,22,0],[-50,22,77],2.4);         // hi-hat stand up to the bottom cymbal
  tripod(-20,10,0.1,20); tube3(c,[-20,10,4],[-20,10,40],2.2);          // snare stand
  [[-14,-4],[14,4],[-2,14]].forEach(function(q,i){ var o=KIT.snare, f=(i*120+60)*D2R; tube3(c,[-20,10,40], add(sub(o.c,mul(o.n,o.depth+1)),[o.r*0.8*Math.cos(f),o.r*0.8*Math.sin(f),0]),1.4); });
  // floor tom legs
  [40,160,280].forEach(function(a){ var o=KIT.ft, f=a*D2R, top=add(sub(o.c,mul(o.n,o.depth*0.35)),[ (o.r+1.5)*Math.cos(f), (o.r+1.5)*Math.sin(f), 0]);
    tube3(c, [top[0]+5*Math.cos(f), top[1]+5*Math.sin(f), 0], top, 1.8); });
  // kick spurs
  [-1,1].forEach(function(sg){ var k=KIT.kick; tube3(c,[k.c[0]+sg*36, k.c[1]+6, 0],[k.c[0]+sg*26, k.c[1]+12, 18],1.8); });
  // pedal bases
  pedalBase(c, KICK_PEDAL); pedalBase(c, HH_PEDAL);
  BG=b.c;
}
function pedalBase(c, P){
  var w=5, a=add(P.heel,[-w,0,-1.5]), b=add(P.heel,[w,0,-1.5]), d=[P.toe[0]-w,P.toe[1]+6,0.5], e=[P.toe[0]+w,P.toe[1]+6,0.5];
  poly(c,[proj(a),proj(b),proj(e),proj(d)],true); c.fillStyle='#16181c'; c.fill(); c.strokeStyle='#3b4048'; c.lineWidth=1; c.stroke();
}

// ---------- drums: drawn once into their own little images ----------
function drumSprite(id){
  var o=KIT[id], N=56, top=o.c, bot=sub(o.c,mul(o.n,o.depth));
  var T=ring(top,o.a,o.b,o.r+0.6,N), B=ring(bot,o.a,o.b,o.r+0.6,N), Hd=ring(top,o.a,o.b,o.r-0.4,N);
  var all=T.concat(B), x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; all.forEach(function(p){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); });
  var pad=14; x0=Math.floor(x0-pad); y0=Math.floor(y0-pad); x1=Math.ceil(x1+pad); y1=Math.ceil(y1+pad);
  var sp=makeCanvas(x1-x0,y1-y0), c=sp.x; c.translate(-x0,-y0);
  var ppc=pxPerCm(top), pt=proj(top), pb=proj(bot), axis=[pt[0]-pb[0], pt[1]-pb[1]];
  var shell=hull(all), kick=o.kind==='kick';
  // shell
  poly(c, shell, true); c.fillStyle=across(c, shell, axis, o.metal?STEEL:WOOD); c.fill();
  c.save(); poly(c, shell, true); c.clip();
  if(!o.metal){ // grain: faint lines along the shell
    for(var gI=0; gI<26; gI++){ var f=Math.PI*(gI/26)+Math.PI*0.02, out=add(mul(o.a,Math.cos(f+Math.PI)),mul(o.b,Math.sin(f+Math.PI)));
      var p1=proj(add(top,mul(out,o.r))), p2=proj(add(bot,mul(out,o.r)));
      c.strokeStyle='rgba(30,12,2,'+(0.08+0.12*((gI*37)%7)/7)+')'; c.lineWidth=0.7; c.beginPath(); c.moveTo(p1[0],p1[1]); c.lineTo(p2[0],p2[1]); c.stroke(); }
    // lacquer gloss streak
    var gl=across(c, shell, axis, [[0,'rgba(255,255,255,0)'],[0.36,'rgba(255,255,255,0)'],[0.41,'rgba(255,236,210,.32)'],[0.44,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']]);
    c.fillStyle=gl; c.fillRect(x0,y0,x1-x0,y1-y0);
  } else { // a metal snare: a soft darker band around the middle
    var mb=ring(sub(top,mul(o.n,o.depth*0.5)),o.a,o.b,o.r+0.7,N); c.strokeStyle='rgba(20,24,30,.28)'; c.lineWidth=o.depth*0.25*ppc; poly(c,mb,false); c.stroke();
  }
  c.restore();
  var cam=CAM.pos;
  function visible(f, at){ var out=add(mul(o.a,Math.cos(f)),mul(o.b,Math.sin(f))), p=add(at,mul(out,o.r)); return dot(out, sub(cam,p))>0; }
  // bottom hoop: only the half facing us
  if(kick){ c.strokeStyle='#2b170b'; c.lineWidth=2.6*ppc; } else { c.strokeStyle=across(c,shell,axis,CHROME); c.lineWidth=1.1*ppc; }
  drawVisibleArc(c, o, bot, B, visible);
  // lugs and tension rods
  var nl=o.lugs||(kick?10:8);
  for(var L=0; L<nl; L++){ var f=(L+0.5)/nl*2*Math.PI; if(!visible(f,top)) continue;
    var out=add(mul(o.a,Math.cos(f)),mul(o.b,Math.sin(f)));
    if(kick){ // claws on the batter hoop
      var q1=proj(add(top,mul(out,o.r+1.8))), q2=proj(add(sub(top,mul(o.n,4)),mul(out,o.r+1.4)));
      tube(c,q1,q2,Math.max(1.4,1.1*ppc));
      var q3=proj(add(sub(bot,mul(o.n,-1)),mul(out,o.r+0.5))), q4=proj(add(sub(bot,mul(o.n,-5)),mul(out,o.r+1.3))); tube(c,q3,q4,Math.max(1.2,1*ppc));
      continue; }
    var l0=o.metal?0.12:0.28, l1=o.metal?0.88:0.6;
    var a1=proj(add(sub(top,mul(o.n,o.depth*l0)),mul(out,o.r+0.9))), a2=proj(add(sub(top,mul(o.n,o.depth*l1)),mul(out,o.r+0.9)));
    tube(c,a1,a2,Math.max(1.6,(o.metal?1.1:1.6)*ppc));
    var r1=proj(add(top,mul(out,o.r+0.9))), r2=proj(add(sub(top,mul(o.n,o.depth*l0)),mul(out,o.r+0.9))); tube(c,r1,r2,Math.max(0.9,0.5*ppc));
  }
  if(o.metal){ // strainer on the side facing us
    var sf=-0.5*Math.PI+0.5, so=add(mul(o.a,Math.cos(sf)),mul(o.b,Math.sin(sf))), s1=proj(add(sub(top,mul(o.n,o.depth*0.3)),mul(so,o.r+1.6))), s2=proj(add(sub(top,mul(o.n,o.depth*0.7)),mul(so,o.r+1.6)));
    tube(c,s1,s2,Math.max(3,2.6*ppc),'#1c1f24');
  }
  if(id==='kick'){ // tom holder on top of the kick
    var base=[KIT.kick.c[0],KIT.kick.c[1]+18,KIT.kick.c[2]+KIT.kick.r+1];
    tube3(c, sub(base,[0,0,2]), add(base,[0,0,14]), 2.6);
    ['t1','t2'].forEach(function(tid){ var tt=KIT[tid], att=add(sub(tt.c,mul(tt.n,tt.depth*0.55)), mul(tt.a, tid==='t1'?tt.r*0.7:-tt.r*0.7)); tube3(c, add(base,[0,0,14]), att, 1.8); });
  }
  // head: coated white, lit from the upper left
  var hc=proj(top), hr=o.r*ppc;
  poly(c, Hd, true);
  var hg=c.createRadialGradient(hc[0]-hr*0.35,hc[1]-hr*0.45,hr*0.05,hc[0],hc[1],hr*1.25);
  hg.addColorStop(0,'#fbfaf6'); hg.addColorStop(0.55,'#ebe6dc'); hg.addColorStop(1,'#c9c2b4'); c.fillStyle=hg; c.fill();
  if(kick){ var pc=ring(add(top,mul(o.b,-4)),o.a,o.b,5,24); poly(c,pc,true); c.fillStyle='rgba(120,110,95,.25)'; c.fill(); }
  var col=ring(top,o.a,o.b,o.r-1.6,N); poly(c,col,true); c.strokeStyle='rgba(110,98,80,.22)'; c.lineWidth=Math.max(0.8,0.5*ppc); c.stroke();
  // top hoop
  poly(c, T, true);
  if(kick){ c.strokeStyle='#3a1f0e'; c.lineWidth=3.2*ppc; c.stroke(); c.strokeStyle='rgba(255,210,160,.25)'; c.lineWidth=0.8*ppc; c.stroke(); }
  else { c.strokeStyle=across(c,shell,axis,CHROME); c.lineWidth=Math.max(1.6,1.35*ppc); c.stroke(); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=0.6; c.stroke(); }
  SPR[id]={img:sp.c, x:x0, y:y0, w:x1-x0, h:y1-y0, head:Hd, hoop:T, tr:discT(top,o.a,o.b,o.r)};
}
function drawVisibleArc(c, o, at, pts, visible){
  var N=pts.length-1, start=-1, i;
  for(i=0;i<N;i++) if(!visible(i/N*2*Math.PI,at)){ start=i; break; }
  if(start<0){ poly(c,pts,true); c.stroke(); return; }
  var run=[]; for(var k=1;k<=N;k++){ var j=(start+k)%N; if(visible(j/N*2*Math.PI,at)) run.push(pts[j]); else if(run.length){ if(run.length>1){ poly(c,run,false); c.stroke(); } run=[]; } }
  if(run.length>1){ poly(c,run,false); c.stroke(); }
}

// ---------- cymbals (drawn every frame: they swing when hit) ----------
var CONIC = !!(window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype.createConicGradient);
function cymBasis(n){ var a=unit(cross([0,1,0],n)); if(a[0]<0) a=mul(a,-1); var b=unit(cross(n,a)); if(b[1]<0) b=mul(b,-1); return [a,b]; }
function cymbal(c, cen, n, r, glow, accent){
  var ab=cymBasis(n), a=ab[0], b=ab[1];
  var ppc=pxPerCm(cen);
  // edge thickness / underside
  var rim=ring(sub(cen,mul(n,0.7)),a,b,r,48); poly(c,rim,true); c.fillStyle='#4a3512'; c.fill();
  // the disc, slightly cone-shaped: the edge sits lower than the bell
  var edge=ring(sub(cen,mul(n,1.2)),a,b,r,48); poly(c,edge,true);
  var m=discT(cen,a,b,r);
  c.save(); c.clip(); c.transform(m[0],m[1],m[2],m[3],m[4],m[5]);
  var g=c.createRadialGradient(-0.18,-0.25,0.02,0,0,1.05);
  g.addColorStop(0,'#f6dc8e'); g.addColorStop(0.16,'#d7a948'); g.addColorStop(0.2,'#ebc66c'); g.addColorStop(0.5,'#c99a3e'); g.addColorStop(0.85,'#a97c2c'); g.addColorStop(1,'#7a581d');
  c.fillStyle=g; c.fillRect(-1.2,-1.2,2.4,2.4);
  if(CONIC){ var cg=c.createConicGradient(-0.6,0,0);
    [[0,'rgba(255,246,214,0)'],[0.08,'rgba(255,246,214,.42)'],[0.17,'rgba(255,246,214,0)'],[0.5,'rgba(255,246,214,0)'],[0.58,'rgba(255,246,214,.32)'],[0.67,'rgba(255,246,214,0)'],[1,'rgba(255,246,214,0)']].forEach(function(s){ cg.addColorStop(s[0],s[1]); });
    c.fillStyle=cg; c.fillRect(-1.2,-1.2,2.4,2.4); }
  // lathe grooves
  c.lineWidth=0.006; for(var q=0.24;q<1;q+=0.055){ c.beginPath(); c.arc(0,0,q,0,2*Math.PI); c.strokeStyle=(q*100|0)%2?'rgba(70,45,10,.20)':'rgba(255,240,200,.14)'; c.stroke(); }
  c.restore();
  poly(c,edge,true); c.strokeStyle='rgba(60,40,10,.75)'; c.lineWidth=Math.max(0.7,0.35*ppc); c.stroke();
  // bell
  var bm=discT(add(cen,mul(n,0.6)),a,b,r*0.2);
  c.save(); c.transform(bm[0],bm[1],bm[2],bm[3],bm[4],bm[5]); c.beginPath(); c.arc(0,0,1,0,2*Math.PI);
  var bg=c.createRadialGradient(-0.3,-0.35,0.05,0,0,1); bg.addColorStop(0,'#fff0bd'); bg.addColorStop(0.6,'#dcb055'); bg.addColorStop(1,'#9c7428'); c.fillStyle=bg; c.fill(); c.restore();
  // felt and wing nut
  var nut=proj(add(cen,mul(n,2.4))), nb=proj(add(cen,mul(n,0.8))); tube(c,nb,nut,Math.max(1.2,0.9*ppc),'#111');
  c.fillStyle='#1b1b1d'; c.beginPath(); c.arc(nut[0],nut[1],Math.max(1.2,0.9*ppc),0,2*Math.PI); c.fill();
  if(glow>0.02) cymGlow(c, cen, n, r, glow, accent);
}
function cymGlow(c, cen, n, r, glow, accent){ // the flash of a hit, drawn over the cymbal
  var ab=cymBasis(n), edge=ring(sub(cen,mul(n,1.2)),ab[0],ab[1],r,40), m=discT(cen,ab[0],ab[1],r);
  c.save(); poly(c,edge,true); c.clip(); c.transform(m[0],m[1],m[2],m[3],m[4],m[5]);
  var hg=c.createRadialGradient(0,0.25,0,0,0.1,1.1); hg.addColorStop(0,'rgba(255,250,230,'+(0.85*glow)+')'); hg.addColorStop(0.6,hexA(accent,0.35*glow)); hg.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=hg; c.fillRect(-1.2,-1.2,2.4,2.4); c.restore();
  glowRing(c, edge, accent, glow);
}
// a cymbal at rest looks the same every frame: keep it as a little image and only draw the flash over it
var CYM={};
function cymCached(c, key, cen, n, r, glow, accent){
  var s=CYM[key];
  if(!s){ var ab=cymBasis(n), pts=ring(cen,ab[0],ab[1],r+2,24).concat([proj(add(cen,mul(n,3.5))), proj(sub(cen,mul(n,3)))]), x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    pts.forEach(function(p){ x0=Math.min(x0,p[0]); y0=Math.min(y0,p[1]); x1=Math.max(x1,p[0]); y1=Math.max(y1,p[1]); });
    x0=Math.floor(x0-4); y0=Math.floor(y0-4); x1=Math.ceil(x1+4); y1=Math.ceil(y1+4);
    var sp=makeCanvas(x1-x0,y1-y0); sp.x.translate(-x0,-y0); cymbal(sp.x, cen, n, r, 0, accent);
    s=CYM[key]={img:sp.c, x:x0, y:y0, w:x1-x0, h:y1-y0}; }
  c.drawImage(s.img,s.x,s.y,s.w,s.h);
  if(glow>0.02) cymGlow(c, cen, n, r, glow, accent);
}
function glowRing(c, pts, col, g){
  poly(c,pts,true); c.lineJoin='round';
  c.strokeStyle=hexA(col,0.16*g); c.lineWidth=9; c.stroke();
  c.strokeStyle=hexA(col,0.3*g); c.lineWidth=5; c.stroke();
  c.strokeStyle=hexA(col,0.95*g); c.lineWidth=2; c.stroke();
}
function hexA(hex, a){ var n=parseInt(hex.slice(1),16); return 'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a.toFixed(3)+')'; }

// ---------- pedals and feet ----------
function shoe(c, P, press, label){
  var heel=P.heel, toe=add(P.toe,[0,0,-4*press]), dir=unit(sub(toe,heel)), side=[1,0,0], up=unit(cross(side,dir));
  // footboard
  var fb=[add(heel,[-4,0,0]),add(heel,[4,0,0]),add(toe,[4,0,0]),add(toe,[-4,0,0])].map(proj);
  poly(c,fb,true); c.fillStyle=lin(c,fb[0][0],0,fb[1][0],0,CHROME); c.fill(); c.strokeStyle='#30343a'; c.lineWidth=0.8; c.stroke();
  // shoe: a dark sole and upper resting on the board
  var mid=add(mul(add(heel,toe),0.5),mul(up,3.5)), m=discT(mid,side,dir,1);
  c.save(); c.transform(m[0]*5.2,m[1]*5.2,m[2]*15,m[3]*15,m[4],m[5]); c.beginPath(); c.arc(0,0,1,0,2*Math.PI);
  var sg=c.createRadialGradient(-0.3,-0.2,0.1,0,0,1); sg.addColorStop(0,'#3a3f49'); sg.addColorStop(1,'#0d0f13'); c.fillStyle=sg; c.fill();
  c.lineWidth=0.08; c.strokeStyle='rgba(160,170,185,.35)'; c.stroke(); c.restore();
  var lp=proj(add(mid,mul(up,4))); badge(c, lp, label, 7.5, true);
}
function kickPedal(c, press, glow){
  var P=KICK_PEDAL, ang=(1-press)*38*D2R, ax=[1,0,0], rest=sub(P.beat,P.pivot), ball=add(P.pivot, rot(rest, ax, -ang));
  // frame posts and the beater
  tube3(c, add(P.pivot,[-6,0,-10]), add(P.pivot,[-6,0,2]), 1.6); tube3(c, add(P.pivot,[6,0,-10]), add(P.pivot,[6,0,2]), 1.6);
  tube3(c, add(P.pivot,[-6,0,2]), add(P.pivot,[6,0,2]), 1.4);
  var pp=proj(P.pivot), pbp=proj(ball); tube(c,pp,pbp,Math.max(1.4,0.8*pxPerCm(ball)));
  var br=3*pxPerCm(ball); var bg=c.createRadialGradient(pbp[0]-br*0.3,pbp[1]-br*0.3,br*0.1,pbp[0],pbp[1],br);
  bg.addColorStop(0,'#f2efe8'); bg.addColorStop(1,'#9b968b'); c.fillStyle=bg; c.beginPath(); c.arc(pbp[0],pbp[1],br,0,2*Math.PI); c.fill();
}
function badge(c, p, txt, r, dark){
  c.beginPath(); c.arc(p[0],p[1],r,0,2*Math.PI); c.fillStyle=dark?'rgba(20,22,27,.88)':'rgba(255,255,255,.92)'; c.fill(); c.strokeStyle=dark?'rgba(255,255,255,.55)':'rgba(0,0,0,.45)'; c.lineWidth=1; c.stroke();
  c.fillStyle=dark?'#f1f2f5':'#14161b'; c.font='700 '+(r*(txt.length>1?0.9:1.15)).toFixed(1)+'px -apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,p[0],p[1]+0.5);
}

// ---------- sticks ----------
function stick(c, k, pose){
  var P=pose.pos, h=pose.h, sh=SHOULDER[k];
  var dH=[sh[0]-P[0], sh[1]-P[1], 0], l=Math.hypot(dH[0],dH[1])||1; dH=[dH[0]/l, dH[1]/l, 0];
  // forearms angle inward, so the right stick's butt sits further right and the left one's further left
  var yw=(k==='R'?20:-20)*D2R, cy=Math.cos(yw), sy=Math.sin(yw); dH=[dH[0]*cy-dH[1]*sy, dH[0]*sy+dH[1]*cy, 0];
  var th0=13*D2R, Lt=27, Lb=13;
  var G=add(add(P, add(mul(dH,Lt*Math.cos(th0)), [0,0,Lt*Math.sin(th0)])), [dH[0]*2*h, dH[1]*2*h, 5*h]);
  var th=th0-h*66*D2R, sd=[-dH[0]*Math.cos(th), -dH[1]*Math.cos(th), -Math.sin(th)];
  var tip=add(G,mul(sd,Lt)), butt=add(G,mul(sd,-Lb));
  var pt=proj(tip), pb=proj(butt), pg=proj(G);
  var dx=pt[0]-pb[0], dy=pt[1]-pb[1], dist=Math.hypot(dx,dy)||1, ux=dx/dist, uy=dy/dist, n=[-uy,ux];
  var kt=pxPerCm(tip), kb=pxPerCm(butt), wb=Math.max(3,1.45*kb), wn=Math.max(1.6,0.85*kt);
  // shadow on the surface under the stick: light from above, fades toward the hand
  var zs=P[2]-0.6, st=proj([tip[0]+0.8,tip[1]+1.6,zs]), sb=proj([butt[0]+0.8,butt[1]+1.6,zs]);
  var sn=[-(st[1]-sb[1]), st[0]-sb[0]], sl=Math.hypot(sn[0],sn[1])||1; sn=[sn[0]/sl,sn[1]/sl];
  var shg=c.createLinearGradient(st[0],st[1],sb[0],sb[1]); shg.addColorStop(0,'rgba(0,0,0,'+(0.45*(1-0.7*Math.min(1,h)))+')'); shg.addColorStop(0.55,'rgba(0,0,0,0)');
  c.fillStyle=shg; c.beginPath(); c.moveTo(st[0]+sn[0]*wn*0.6,st[1]+sn[1]*wn*0.6); c.lineTo(sb[0]+sn[0]*wb*0.6,sb[1]+sn[1]*wb*0.6); c.lineTo(sb[0]-sn[0]*wb*0.6,sb[1]-sn[1]*wb*0.6); c.lineTo(st[0]-sn[0]*wn*0.6,st[1]-sn[1]*wn*0.6); c.fill();
  // the hickory stick (same outline as in the top view)
  c.fillStyle='#dcb27a'; c.strokeStyle='#5a3a1c'; c.lineWidth=0.8; c.lineJoin='round';   // light hickory, so it stands out against the wood shells
  var path=new Path2D(stickPoly(pb, pt, n, wb, wn, 0, 1)); c.fill(path); c.stroke(path);
  c.fillStyle='rgba(138,90,46,.55)'; c.fill(new Path2D(stickPoly(pb, pt, n, wb*0.98, wn, 0, 0.3)));
  var side=(n[0]*-0.6+n[1]*-0.8)>0?1:-1;
  c.fillStyle='rgba(247,224,180,.85)'; c.fill(new Path2D(stickPoly(pb, pt, n, wb, wn, 0.03, 0.93, side>0?0.2:-0.8, side>0?0.8:-0.2)));
  var bR=Math.max(1.8,0.75*kt);
  var bgd=c.createRadialGradient(pt[0]-bR*0.3,pt[1]-bR*0.3,bR*0.1,pt[0],pt[1],bR); bgd.addColorStop(0,'#fff8e8'); bgd.addColorStop(0.55,'#e9cf9f'); bgd.addColorStop(1,'#a77a45');
  c.save(); c.translate(pt[0],pt[1]); c.rotate(Math.atan2(uy,ux)); c.beginPath(); c.ellipse(0,0,bR*1.15,bR,0,0,2*Math.PI); c.fillStyle=bgd; c.fill(); c.strokeStyle='#7a5228'; c.lineWidth=0.5; c.stroke(); c.restore();
  // a small burst where the stick lands
  var a=pose.age; if(a>=0 && a<0.14 && pose.d>=0){ var u=a/0.14, hp=proj(P), rr=(6+10*u)*(0.5+0.5*(pose.vel||0.7));
    var sg=c.createRadialGradient(hp[0],hp[1],0,hp[0],hp[1],rr); sg.addColorStop(0,'rgba(255,255,255,'+(0.9*(1-u))+')'); sg.addColorStop(1,'rgba(255,230,170,0)');
    c.fillStyle=sg; c.beginPath(); c.arc(hp[0],hp[1],rr,0,2*Math.PI); c.fill(); }
  return {grip:[pg[0]*0.65+pb[0]*0.35, pg[1]*0.65+pb[1]*0.35]};
}

// ---------- layout ----------
var ORDER3=null;
function layout(){
  if(!cv) return;
  var r=cv.getBoundingClientRect(); W=r.width; H=r.height;
  if(W<20||H<20){ ready=false; return; }
  DPR=Math.min(2, window.devicePixelRatio||1);
  cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); ctx.setTransform(DPR,0,0,DPR,0,0);
  fit(); drawBG(); SPR={}; CYM={};
  ['kick','snare','t1','t2','ft'].forEach(drumSprite);
  // paint far to near (by the camera depth of each object's center)
  ORDER3=IDS.concat(['kpedal']).map(function(id){ var p = id==='kpedal' ? KICK_PEDAL.pivot : KIT[id].c; return {id:id, z:dot(sub(p,CAM.pos),fw)}; })
    .sort(function(a,b){ return b.z-a.z; }).map(function(o){ return o.id; });
  ready=true;
}
function layoutLane(){
  if(!lane) return; var r=lane.getBoundingClientRect(); LW=r.width; LH=r.height; if(LW<10||LH<10) return;
  lane.width=Math.round(LW*DPR); lane.height=Math.round(LH*DPR); lctx.setTransform(DPR,0,0,DPR,0,0);
}

// ---------- per-frame drawing ----------
function lastHit(id, v){
  var g=GEOM[id], arr=S.byEl[id]||[], i=adv('e'+id,arr,v), last=i>0?arr[i-1]:null, age=last?v-last.t:99;
  var tapAge=g&&g.tapT?performance.now()/1000-g.tapT:99;
  if(tapAge<age || !(age>=0)){ age=tapAge; last=tapAge<99?{v:g.tapV}:null; }
  return {age:age, v:last?(last.v||0.8):0};
}
function drumFlash(c, id, lh){
  var s=SPR[id], dur=0.45; if(!s || !(lh.age>=0) || lh.age>dur) return;
  var a=lh.age/dur, vel=lh.v, m=s.tr, col=ACC[id];
  c.save(); poly(c,s.head,true); c.clip(); c.transform(m[0],m[1],m[2],m[3],m[4],m[5]);
  var al=Math.min(1,0.75*vel*Math.exp(-lh.age/0.09)+0.0);
  var g=c.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,'rgba(255,255,255,'+al+')'); g.addColorStop(0.5,hexA(col,0.55*al)); g.addColorStop(1,hexA(col,0.15*al)); c.fillStyle=g; c.fillRect(-1.2,-1.2,2.4,2.4);
  c.beginPath(); c.arc(0,0,0.2+0.85*a,0,2*Math.PI); c.lineWidth=0.05*(1-a); c.strokeStyle=hexA(col,0.9*(1-a)*Math.min(1,vel+0.2)); c.stroke();
  c.restore();
  var gl=Math.max(0,1-lh.age/0.3)*Math.min(1,vel+0.25);
  if(gl>0.02) glowRing(c, s.hoop, col, gl);
}
function swing(id, lh, strength){ // cymbal swing after a hit: the edge nearest the drummer dips, then it rocks
  var o=KIT[id]; if(!(lh.age>=0) || lh.age>3) return null;
  var amp=strength*lh.v*Math.exp(-lh.age*2.6), ang=amp*Math.cos(lh.age*2*Math.PI*1.9);
  if(amp<0.12) return null;
  var n2=rot(o.n,[1,0,0],ang*D2R);
  return rot(n2,[0,1,0],0.35*amp*Math.sin(lh.age*2*Math.PI*1.7)*D2R);
}
function render(v){
  if(!ready) layout(); if(!ready) return;
  var c=ctx; c.setTransform(DPR,0,0,DPR,0,0); c.drawImage(BG,0,0,W,H);
  var hatOpen=Math.max(1-hatClosed(v), hatTapOpen()), kp=kickPress(v);
  var lhs={}; IDS.forEach(function(id){ lhs[id]=lastHit(id,v); });
  ORDER3.forEach(function(id){
    if(id==='kpedal'){ kickPedal(c,kp); return; }
    var o=KIT[id], lh=lhs[id];
    if(SPR[id]){ var s=SPR[id]; c.drawImage(s.img,s.x,s.y,s.w,s.h); drumFlash(c,id,lh); return; }
    var glow = lh.age>=0 && lh.age<0.7 ? Math.max(0,1-lh.age/0.7)*Math.min(1,lh.v+0.2) : 0;
    if(id==='hh'){ // closed, the two cymbals are clamped together; open, the top one rings and rocks
      var bot=[o.c[0],o.c[1],o.c[2]-1.4], top=add(o.c,[0,0,0.2+4.6*hatOpen]);   // the gap is a little wider than real, so it reads on a phone
      cymCached(c, 'hhBot', bot, o.n, o.r, 0, ACC.hh);
      var pr=proj(add(bot,[0,0,0.6])), pt2=proj(add(top,[0,0,3])); tube(c,pr,pt2,Math.max(1,0.6*pxPerCm(top)));
      var sw = hatOpen>0.05 ? swing('hh',lh,3*hatOpen) : null;
      if(hatOpen<0.01 && !sw) cymCached(c, 'hhTop', top, o.n, o.r, glow, ACC.hh);
      else cymbal(c, top, sw||o.n, o.r, glow, ACC.hh);
      return;
    }
    var swn=swing(id,lh,id==='ride'?2.2:6);
    if(swn) cymbal(c, o.c, swn, o.r, glow, ACC[id]); else cymCached(c, id, o.c, o.n, o.r, glow, ACC[id]);
  });
  // feet on the pedals: right on the kick, left on the hi-hat (down = closed)
  shoe(c, KICK_PEDAL, kp, 'RF'); shoe(c, HH_PEDAL, 1-hatOpen, 'LF');
  var pl=handPose('L',v,POSE3), pr2=handPose('R',v,POSE3);
  var gL=stick(c,'L',pl), gR=stick(c,'R',pr2);
  badge(c,gL.grip,'L',7.5); badge(c,gR.grip,'R',7.5);
  renderLane(v);
}

// ---------- the lane of coming hits ----------
var ROW_OF=[4,3,1,1,2,2,2,0,0,0], TOM_OFF={4:-0.28,5:0,6:0.28};
var NOTE_COL=[ACC.kick,ACC.snare,ACC.hh,ACC.hh,ACC.t1,ACC.t2,ACC.ft,ACC.ride,ACC.c1,ACC.c2];
var DOWN=0, PERIOD=0.5;
function prep(){
  // the beat period, and which beat starts the bar: kicks on 1 (and 3), snare on 2 and 4, crashes on 1
  var B=S.beats||[], hits=S.hits||[];
  if(B.length>2){ var d=[]; for(var i=1;i<B.length;i++) d.push(B[i]-B[i-1]); d.sort(function(a,b){return a-b;}); PERIOD=d[d.length>>1]; }
  else PERIOD = S.bpm>0 ? 60/S.bpm : 0.5;
  DOWN=0; if(B.length<8) return;
  var sc=[0,0,0,0], j=0;
  for(var k=0;k<B.length;k++){ var t=B[k];
    while(j<hits.length && hits[j].t<t-0.06) j++;
    for(var q=j;q<hits.length && hits[q].t<=t+0.06;q++){ var h=hits[q], w=h.v||0.7;
      for(var ph=0;ph<4;ph++){ var pos=((k-ph)%4+4)%4;
        if(h.d===0) sc[ph]+= pos===0?1.2*w : pos===2?0.4*w : -0.2*w;
        else if(h.d===1) sc[ph]+= (pos===1||pos===3)?1*w : -0.5*w;
        else if(h.d===8||h.d===9) sc[ph]+= pos===0?1.5*w : -0.3*w; } } }
  var best=0; for(var p=1;p<4;p++) if(sc[p]>sc[best]) best=p; DOWN=best;
}
function firstAfter(arr, t, key){ var l=0,h=arr.length; while(l<h){ var m=(l+h)>>1; if((key?arr[m][key]:arr[m])<t) l=m+1; else h=m; } return l; }
function glyph(c, d, x, y, r, al, vel){
  var col=NOTE_COL[d]; c.globalAlpha=al;
  if(d===2||d===3||d===7||d===8||d===9){ // cymbals as crosses (open hi-hat with a ring, crash as a star)
    c.strokeStyle=col; c.lineWidth=Math.max(1.6,r*0.42); c.lineCap='round'; var q=r*0.85;
    c.beginPath(); c.moveTo(x-q,y-q); c.lineTo(x+q,y+q); c.moveTo(x+q,y-q); c.lineTo(x-q,y+q);
    if(d>=8){ c.moveTo(x,y-q*1.25); c.lineTo(x,y+q*1.25); }
    c.stroke();
    if(d===3){ c.lineWidth=1.3; c.beginPath(); c.arc(x,y,r*1.35,0,2*Math.PI); c.stroke(); }
    if(d===7){ c.fillStyle=col; c.beginPath(); c.arc(x,y,r*0.38,0,2*Math.PI); c.fill(); }
  } else {
    var ghost=d===1 && vel<0.38;
    c.beginPath(); c.arc(x,y,ghost?r*0.7:r,0,2*Math.PI);
    if(ghost){ c.strokeStyle=col; c.lineWidth=1.4; c.stroke(); }
    else { var g=c.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r); g.addColorStop(0,'#fff'); g.addColorStop(0.35,col); g.addColorStop(1,hexA(col,0.75)); c.fillStyle=g; c.fill(); }
  }
  c.globalAlpha=1;
}
function renderLane(v){
  if(!lane) return; if(LW<10){ layoutLane(); if(LW<10) return; }
  var c=lctx; c.setTransform(DPR,0,0,DPR,0,0);
  var bg=c.createLinearGradient(0,0,0,LH); bg.addColorStop(0,'#0d1017'); bg.addColorStop(1,'#090b10'); c.fillStyle=bg; c.fillRect(0,0,LW,LH);
  var head=Math.min(14,LH*0.17), rowH=(LH-head-3)/5, nowX=Math.round(LW*0.2), P=PERIOD||0.5;
  var pps=(LW-nowX)/(5.5*P), t0=v-nowX/pps, t1=v+(LW-nowX)/pps;
  function X(t){ return nowX+(t-v)*pps; }
  function Y(row){ return head+rowH*(row+0.5); }
  // rows
  for(var rI=0;rI<5;rI++){ c.fillStyle=rI%2?'rgba(255,255,255,.018)':'rgba(255,255,255,0)'; c.fillRect(0,head+rowH*rI,LW,rowH);
    c.strokeStyle='rgba(255,255,255,.05)'; c.lineWidth=1; c.beginPath(); c.moveTo(0,Math.round(Y(rI))+0.5); c.lineTo(LW,Math.round(Y(rI))+0.5); c.stroke(); }
  // beats and bars
  var B=S.beats||[];
  if(B.length){ c.font='600 '+Math.max(8,Math.min(10.5,head*0.72)).toFixed(1)+'px -apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif'; c.textAlign='center'; c.textBaseline='middle';
    for(var k=Math.max(0,firstAfter(B,t0)-1); k<B.length && B[k]<=t1+P; k++){ var x=X(B[k]); if(x<-20||x>LW+20) continue;
      var pos=((k-DOWN)%4+4)%4;
      c.strokeStyle= pos===0?'rgba(255,255,255,.22)':'rgba(255,255,255,.07)'; c.lineWidth=pos===0?1.2:1;
      c.beginPath(); c.moveTo(Math.round(x)+0.5,head); c.lineTo(Math.round(x)+0.5,LH); c.stroke();
      c.fillStyle= pos===0?'rgba(255,205,120,.95)':'rgba(220,225,235,.42)';
      c.fillText(String(pos+1), x, head*0.55); } }
  // notes
  var hits=S.hits||[], r=Math.max(3,Math.min(6.2,rowH*0.36));
  for(var i=Math.max(0,firstAfter(hits,t0-0.05,'t')); i<hits.length && hits[i].t<=t1+0.05; i++){ var h=hits[i], x2=X(h.t), dt=h.t-v;
    var row=ROW_OF[h.d], y=Y(row)+(TOM_OFF[h.d]||0)*rowH, al = dt<0 ? Math.max(0.18, 1+dt/(1.6*P)) : 1;
    var near=Math.abs(dt)<0.07;
    if(near){ var gr=c.createRadialGradient(x2,y,0,x2,y,r*3); gr.addColorStop(0,hexA(NOTE_COL[h.d],0.55)); gr.addColorStop(1,hexA(NOTE_COL[h.d],0)); c.fillStyle=gr; c.beginPath(); c.arc(x2,y,r*3,0,2*Math.PI); c.fill(); }
    glyph(c, h.d, x2, y, r*(0.75+0.35*Math.min(1,h.v||0.8))*(near?1.18:1), al, h.v||0.8);
  }
  // while correcting, the selected hit is marked
  if(ED && ED.sel && !$('editSheet').hidden){ var xs=X(ED.sel.t); c.fillStyle='rgba(245,165,36,.22)'; c.fillRect(xs-7,head,14,LH-head); c.fillStyle='rgba(245,165,36,.95)'; c.fillRect(xs-1,head,2,LH-head); }
  // the past fades out behind the row names
  var fg=c.createLinearGradient(0,0,nowX,0); fg.addColorStop(0,'rgba(9,11,16,.82)'); fg.addColorStop(1,'rgba(9,11,16,0)'); c.fillStyle=fg; c.fillRect(0,head,nowX,LH-head);
  var names=t('laneRows'); c.font='600 '+Math.max(8,Math.min(10.5,rowH*0.62)).toFixed(1)+'px -apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif'; c.textAlign='left'; c.textBaseline='middle';
  var rowCol=[ACC.ride,ACC.hh,ACC.t1,ACC.snare,ACC.kick];
  for(var q=0;q<5;q++){ c.fillStyle=hexA(rowCol[q],0.85); c.fillText(names[q], 5, Y(q)+0.5); }
  // now line
  c.fillStyle='rgba(255,255,255,.07)'; c.fillRect(nowX-6,head,12,LH-head);
  c.fillStyle='rgba(255,255,255,.9)'; c.fillRect(nowX-0.75,head-2,1.5,LH-head+2);
}

// ---------- taps: which drum is under the finger ----------
function ray(clientX, clientY){ var r=cv.getBoundingClientRect(), sx=clientX-r.left, sy=clientY-r.top;
  return unit(add(fw, add(mul(rt,(sx-VW.ox)/VW.s), mul(upv,-(sy-VW.oy)/VW.s)))); }
function pick(clientX, clientY){
  if(!ready) return null;
  var d=ray(clientX,clientY), best=null;
  IDS.forEach(function(id){ var o=KIT[id], n=o.n, den=dot(d,n); if(Math.abs(den)<1e-4) return;
    var tt=dot(sub(o.c,CAM.pos),n)/den; if(tt<=0) return; var p=add(CAM.pos,mul(d,tt)), q=sub(p,o.c);
    var u=dot(q,o.a)/o.r, w=dot(q,o.b)/o.r, rr=Math.hypot(u,w), lim=o.kind==='cym'||o.kind==='hh'?1.08:1.2;
    if(rr<=lim && (!best || tt<best.t)) best={id:id, t:tt, u:u, w:w, r:rr}; });
  if(!best){ // the pedals and the feet on them: the kick, and the hi-hat closing ("chick")
    var fp=floorAt(d, 4);
    if(fp && Math.abs(fp[0]-KICK_PEDAL.heel[0])<12 && fp[1]>KICK_PEDAL.heel[1]-6 && fp[1]<KICK_PEDAL.pivot[1]+4) best={id:'kick'};
    else if(fp && Math.abs(fp[0]-HH_PEDAL.heel[0])<12 && fp[1]>HH_PEDAL.heel[1]-6 && fp[1]<HH_PEDAL.toe[1]+6) best={id:'hhp'};
  }
  return best;
}
function floorAt(d, z){ var tt=(z-CAM.pos[2])/d[2]; return tt>0 ? add(CAM.pos,mul(d,tt)) : null; }
function snareZone(hit){ // same zones as the big snare: center, edge, rim, and the rim nearest you = cross-stick
  var dx=hit.u, dy=-hit.w, r=Math.hypot(dx,dy), ang=Math.atan2(dy,dx)*180/Math.PI;
  if(r>=0.9) return (ang>45&&ang<135) ? {art:'side',vel:0.75} : {art:'rim',vel:0.8};
  if(r<0.55) return {art:'center', vel:0.92-0.25*r/0.55};
  return {art:'edge', vel:0.6-0.45*(r-0.55)/0.35};
}

// ---------- switching views ----------
var api={on:false, render:render, prep:prep, layout:layout, pick:pick, KIT:KIT, HH_PEDAL:HH_PEDAL, proj:function(p){ return proj(p); }, hitPoint:hitPoint};
function setView(angle, silent){
  api.on=!!angle; var st=$('stage'); st.classList.toggle('angle', api.on);
  var b=$('viewBtn'); if(b){ b.querySelector('span').textContent=t(api.on?'viewTop':'viewAngle'); b.setAttribute('aria-pressed', api.on?'true':'false'); }
  try{ if(!silent) localStorage.setItem('kitView', api.on?'angle':'top'); }catch(e){}
  resetPointers(); ready=false; LW=0;
  if(api.on){ requestAnimationFrame(function(){ layout(); layoutLane(); }); }
}
api.setView=setView;
api._lane=function(v){ renderLane(v); }; api._bg=function(){ ctx.drawImage(BG,0,0,W,H); }; api._cym=function(){ ['c1','ride','c2'].forEach(function(id){ var o=KIT[id]; cymbal(ctx,o.c,o.n,o.r,0,ACC[id]); }); };
function init(){
  cv=$('kit3'); lane=$('lane'); if(!cv) return;
  ctx=cv.getContext('2d'); lctx=lane.getContext('2d');
  if(window.ResizeObserver){ new ResizeObserver(function(){ if(api.on){ ready=false; LW=0; } }).observe(cv); new ResizeObserver(function(){ LW=0; }).observe(lane); }
  window.addEventListener('resize', function(){ ready=false; LW=0; });
  cv.addEventListener('pointerdown', function(e){
    var hit=pick(e.clientX,e.clientY); if(!hit) return; e.preventDefault();
    var editing=!$('editSheet').hidden && ED.sel;
    if(hit.id==='hhp'){ if(!editing) playHat('pedal'); return; }
    if(hit.id==='hh'){ var hz=hatZone(hit.r); if(editing) toggleDrum(hz==='open'?3:2); else playHat(hz); return; }
    if(editing){ toggleDrum(norm(PAD_D[hit.id])); return; }
    if(hit.id==='snare' && hit.u!==undefined){ var z=snareZone(hit); playSnare(z.art, z.vel); armLongPress(e); return; }
    hitPad(hit.id);
  });
  $('viewBtn').addEventListener('click', function(){ setView(!api.on); });
  var pref='angle'; try{ pref=localStorage.getItem('kitView')||'angle'; }catch(e){}
  setView(pref==='angle', true);
  var prevLang=window.onLangChange;
  window.onLangChange=function(){ if(prevLang) prevLang(); setView(api.on, true); };
  prep();
}
init();
return api;
})();
