'use strict';
var $ = function(id){ return document.getElementById(id); };
var NS = 'http://www.w3.org/2000/svg';
var NAMES = t('names');
var EL_OF = ['kick','snare','hh','hh','t1','t2','ft','ride','c1','c2'];
// Everything below is in the photo's own pixel coordinates (512 x 286).
var GEOM = {
  c1:{cx:150,cy:44,rx:47,ry:38,cym:1},   hh:{cx:117,cy:127,rx:39,ry:31,cym:1},
  t1:{cx:221,cy:78,rx:29,ry:26},         t2:{cx:285,cy:78,rx:26,ry:27},
  ride:{cx:355,cy:73,rx:50,ry:49,cym:1}, c2:{cx:431,cy:77,rx:47,ry:38,cym:1},
  snare:{cx:197,cy:164,rx:38,ry:35,sc:1.22},     kick:{cx:270,cy:157,rx:35,ry:28},
  ft:{cx:350,cy:165,rx:42,ry:35}
};
var ORDER = ['kick','ft','snare','t1','t2','hh','c1','ride','c2'];     // paint order (cymbals on top)
var HITPT = {1:[207,161],2:[138,133],3:[138,133],4:[225,84],5:[282,84],6:[341,170],7:[340,95],8:[160,63],9:[417,97]};
var X_OF  = {1:197,2:117,3:117,4:221,5:285,6:350,7:355,8:150,9:431};
var PREF  = {1:'L',2:'R',3:'R',4:'L',5:'R',6:'R',7:'R',8:'R',9:'R'};
var PRIO  = {1:0,8:1,9:1,4:2,5:2,6:2,7:3,2:4,3:4};
var HANDS = { L:{sh:[214,296], rest:[204,180]}, R:{sh:[304,296], rest:[142,142]} };
var STICK = 96;
// each hand strikes its own spot on a drum (left stick on the near-left of the snare, right stick on the
// far-right), so it is easy to see which hand played; cymbals and the hi-hat use the shared point
var HOFF = { L:{1:[-11,5],4:[-5,3],5:[-5,3],6:[-8,4]}, R:{1:[11,-5],4:[5,-2],5:[5,-2],6:[8,-3]} };
function hitPt(k,d){ var p=HITPT[d], o=HOFF[k][d]; return o?[p[0]+o[0],p[1]+o[1]]:p; }
var KPEDAL = {x:258, y:214}, HPEDAL = {x:155, y:233, rot:-40};

// ---------------- SVG kit built on the photo ----------------
function buildKit(){
  var svg=$('kit'), h=[];
  h.push('<defs>'+
    '<image id="photo" href="kit.jpg" x="0" y="0" width="512" height="286" preserveAspectRatio="none"/>'+
    '<radialGradient id="gFlash"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="gFlashC"><stop offset="0" stop-color="#fff6d8" stop-opacity="1"/><stop offset=".5" stop-color="#ffe7a3" stop-opacity=".55"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="gSkin" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e7bb98"/><stop offset=".7" stop-color="#c48d68"/><stop offset="1" stop-color="#94603f"/></radialGradient>'+
    '<radialGradient id="gSleeve" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2a2f39"/><stop offset="1" stop-color="#0c0e12"/></radialGradient>'+
    '<filter id="fStickSh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>'+
    '<radialGradient id="gBead" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff8e8"/><stop offset=".55" stop-color="#e9cf9f"/><stop offset="1" stop-color="#a77a45"/></radialGradient>'+
    '<radialGradient id="gSpark"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".4" stop-color="#fff4d6" stop-opacity=".7"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="gShoe" x1="0" x2="1"><stop offset="0" stop-color="#0b0c0f"/><stop offset=".5" stop-color="#2a2e37"/><stop offset="1" stop-color="#0b0c0f"/></linearGradient>');
  ORDER.forEach(function(id){ var g=GEOM[id];
    h.push('<clipPath id="clip-'+id+'" clipPathUnits="userSpaceOnUse"><ellipse cx="'+g.cx+'" cy="'+g.cy+'" rx="'+(g.rx+1.5)+'" ry="'+(g.ry+1.5)+'"/></clipPath>'); });
  h.push('</defs>');
  h.push('<use href="#photo"/>');
  ORDER.forEach(function(id){ var g=GEOM[id], sc=g.sc||1, rx=g.rx*sc, ry=g.ry*sc;
    h.push('<g id="p-'+id+'">'+
      (sc>1 ? '<ellipse cx="'+(g.cx+2)+'" cy="'+(g.cy+5)+'" rx="'+(rx+3)+'" ry="'+(ry+3)+'" fill="#000" opacity=".55" filter="url(#fStickSh)"/>' : '')+
      (id==='hh' ? '<ellipse id="hhGap" cx="'+(g.cx+1)+'" cy="'+(g.cy+2)+'" rx="'+g.rx+'" ry="'+g.ry+'" fill="#000" opacity="0"/>' : '')+
      '<use href="#photo" class="cp" clip-path="url(#clip-'+id+')"/>'+
      '<ellipse class="fl" cx="'+g.cx+'" cy="'+g.cy+'" rx="'+rx+'" ry="'+ry+'" fill="url(#'+(g.cym?'gFlashC':'gFlash')+')" opacity="0" style="mix-blend-mode:screen"/>'+
      '<ellipse class="ring" cx="'+g.cx+'" cy="'+g.cy+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+(g.cym?'#ffe9a8':'#ffffff')+'" opacity="0"/>'+
    '</g>'); });
  h.push(shoeSVG('footR')+shoeSVG('footL'));
  h.push(handSVG('L')+handSVG('R'));
  svg.innerHTML=h.join('');
  ORDER.forEach(function(id){ var g=GEOM[id], n=$('p-'+id); g.cp=n.querySelector('.cp'); g.fl=n.querySelector('.fl'); g.ring=n.querySelector('.ring'); });
}
function shoeSVG(id){
  return '<g id="'+id+'"><g class="shoe">'+
    '<ellipse cx="2" cy="3" rx="9" ry="19" fill="rgba(0,0,0,.45)"/>'+
    '<path d="M-7 -13 C-7 -21 7 -21 7 -13 L8 10 C8 19 -8 19 -8 10 Z" fill="url(#gShoe)" stroke="#3c414c" stroke-width=".9"/>'+
    '<path d="M-3.5 -9 h7 M-3.5 -5 h7 M-3.5 -1 h7" stroke="#6b7180" stroke-width=".8" stroke-linecap="round"/>'+
    '<path d="M-6 8 C-6 15 6 15 6 8" fill="none" stroke="#4a505c" stroke-width=".8"/></g></g>';
}
function handSVG(k){
  // a hickory drumstick seen from above: blurred shadow on the kit, tapered wooden shaft with a lit edge
  // and a dark edge, a lacquered grip end, and a round bead tip; a small burst at the tip on each hit
  return '<g id="hand'+k+'">'+
    '<path class="shadow" fill="#000" filter="url(#fStickSh)"/>'+
    '<path class="shaft" fill="#c8945a" stroke="#6e4823" stroke-width=".7" stroke-linejoin="round"/>'+
    '<path class="grip" fill="#8a5a2e" opacity=".55"/>'+
    '<path class="lit" fill="#f7e0b4" opacity=".85"/>'+
    '<ellipse class="bead" fill="url(#gBead)" stroke="#7a5228" stroke-width=".5"/>'+
    '<circle class="spark" r="1" fill="url(#gSpark)" opacity="0" style="mix-blend-mode:screen"/></g>';
}

// ---------------- state ----------------
var S = {
  ctx:null, buffer:null, src:null, playing:false, startCtx:0, offset:0, duration:0,
  mode:'none', hits:[], bpm:0, syncMs:0, worker:null, mediaNode:null, analyser:null,
  byEl:{}, hands:{L:[],R:[]}, kicks:[], hats:[], ptr:{}, lastHitIdx:-1, seeking:false, fileToken:0,
  clkOff:null, frameMs:16.7, lastTs:0
};
window.__drum = S;

// iOS audio session: "playback" takes over the phone's audio (stops Spotify etc.);
// "ambient" mixes our drums with whatever another app is playing (and follows the silent switch)
S.mixOthers=false; try{ S.mixOthers=localStorage.getItem('mixOthers')==='1'; }catch(e){}
function setSessionType(){ try{ if(navigator.audioSession) navigator.audioSession.type = S.mixOthers ? 'ambient' : 'playback'; }catch(e){} }
function ensureCtx(){
  if(!S.ctx){
    // tell iOS this is media playback, so the ring/silent switch does not mute it (must be set before audio starts)
    setSessionType();
    var AC = window.AudioContext || window.webkitAudioContext;
    try{ S.ctx = new AC({latencyHint:'interactive'}); }catch(e){ S.ctx = new AC(); }
  }
  return S.ctx;
}
// iOS only lets a page start sound from a completed tap (touchend / click), not from touchstart or pointerdown.
// On every such tap: resume the audio context and play one silent sample, which unlocks it for good.
function unlockAudio(){
  var c=ensureCtx();
  if(c.state!=='running'){ try{ c.resume(); }catch(e){} }
  if(!S.unlocked){
    try{ var b=c.createBuffer(1,1,22050), src=c.createBufferSource(); src.buffer=b; src.connect(c.destination); src.start(0); S.unlocked=true; }catch(e){}
  }
  setTimeout(soundHint, 300);
}
function soundHint(){
  var off = S.ctx && S.ctx.state!=='running';
  $('soundHint').hidden = !off;
}
['touchend','click','keydown'].forEach(function(t){ document.addEventListener(t, function(e){ if(e.target && e.target.closest && e.target.closest('#mixRow')) return; unlockAudio(); }, {capture:true, passive:true}); });
function setMsg(t){ $('msg').textContent = t||''; }
function overlay(show, text, p){
  $('overlay').hidden=!show; if(text) $('ovText').textContent=text;
  $('ovBar').firstChild.style.width = Math.round((p||0)*100)+'%';
  // time left: from how fast the bar has moved since this file started (shown once it is worth waiting for)
  var O=S.ov||(S.ov={}), now=performance.now(), eta='';
  if(!show){ S.ov={}; $('ovEta').textContent=''; $('ovCancel').hidden=true; return; }
  // each stage (loading the AI model, separating, finding hits) runs at its own speed: measure from its start
  if(O.t0==null || (text && text!==O.text)){ O.t0=now; O.p0=p||0; O.text=text||O.text; O.left=null; }
  var dp=(p||0)-O.p0, el=(now-O.t0)/1000;
  if(dp>0.04 && el>3){ var left=el*(1-(p||0))/dp; O.left = O.left==null ? left : 0.7*O.left+0.3*left;
    if(O.left>8){ var m=Math.round(O.left/60); eta = O.left<55 ? t('etaSec').replace('{n}', Math.max(10, Math.round(O.left/5)*5)) : (m<=1 ? t('eta1Min') : t('etaMin').replace('{n}', m)); } }
  $('ovEta').textContent=eta;
  $('ovCancel').hidden=!S.loading;
}
// stop opening the current song: workers stop, nothing that was still on its way is used
$('ovCancel').addEventListener('click', function(){
  S.fileToken++; S.loading=false;
  if(S.sepWorker){ try{ S.sepWorker.terminate(); }catch(e){} S.sepWorker=null; }
  if(S.worker){ try{ S.worker.terminate(); }catch(e){} S.worker=null; }
  overlay(false); S.mode=null; S.buffer=null; S.hits=[]; S.songId=null; clearTimeline(); enableControls(false);
  $('fname').textContent=t('noFile'); setMsg(t('canceled')); renderSongs();
});
function fmt(s){ if(!isFinite(s)||s<0) s=0; var m=Math.floor(s/60), x=Math.floor(s%60); return m+':'+(x<10?'0':'')+x; }

// ---------------- file loading ----------------
$('file').addEventListener('change', function(e){
  var f = e.target.files && e.target.files[0]; if(f) loadFile(f); e.target.value='';
});
function decode(ab){
  return new Promise(function(res,rej){
    try{ var p = S.ctx.decodeAudioData(ab, res, rej); if(p && p.then) p.then(res,rej); }catch(err){ rej(err); }
  });
}
function loadFile(file, fromList){
  var token = ++S.fileToken;
  S.loading=true; S.ov={};
  stopAll(); clearTimeline(); setMsg(''); setListen('mix', true);
  S.songId=(typeof fromList==='string'?fromList:songId(file)); S.loop=null; S.str=[]; if(S.strWorker){ try{S.strWorker.terminate();}catch(e){} S.strWorker=null; } paintLoop(); S.stem=null; S.rest=null; S.clean=null; S.remask=null; S.stemOnsets=null; S.mix44=null; S.sepOk=false; $('listen').hidden=true;
  ensureCtx();
  $('fname').textContent = file.name;
  overlay(true,t('loading'),0.02);
  file.arrayBuffer().then(function(ab){
    if(token!==S.fileToken) return;
    overlay(true,t('decoding'),0.04);
    return decode(ab).then(function(buf){ return buf; }, function(){ return null; });
  }).then(function(buf){
    if(token!==S.fileToken) return;
    if(!buf || buf.duration<0.5){ startLive(file); return; }
    S.mode='buffer'; S.buffer=buf; S.duration=buf.duration; S.offset=0; S.songKey=songKey(buf); S.songName=file.name;
    if(!file.demo) songSave(file, S.songKey, buf.duration, S.songId);   // the demo has its own button
    // 1) separate the drums from the rest of the song (AI model, runs on the phone)
    return separateDrums(buf, token).then(function(stem){
      if(token!==S.fileToken) return;
      var src = stem || buf;
      if(stem){ S.stem=stem; S.sepOk=true; $('listen').hidden=false; }
      if(file.demo){ S.stemOnsets=[]; S.stemEvents=[]; return file.demo; }   // the demo song comes with its drummer's own notes
      if(!stem){ setMsg(t('sepFailed')); if(window.reportProblem) reportProblem('separation', S.sepWhy||'unknown', true, t('sepFailed')); }
      // 2) find every hit in the drum track
      overlay(true,t('analyzing'),0.05);
      if(!stem) return toMono(buf).then(function(m){ return runWorker(m.data, m.sr, token, false); });
      // two passes: the drum track (kick, snare, hi-hat stay clean of bass and guitar)
      // and the full song (toms and cymbals, which the separation model partly removes)
      return anaGet(S.songKey).then(function(a){
        if(a){ S.stemOnsets=a.stemOnsets||[]; S.stemEvents=a.stemEvents||[]; return {hits:a.hits, bpm:a.bpm, beats:a.beats}; }
        return toMono(stem).then(function(m){ return runWorker(m.data, m.sr, token, true, 0, 0.5); }).then(function(rs){
        if(token!==S.fileToken) return null;
        return toMono(buf).then(function(m){ return runWorker(m.data, m.sr, token, false, 0.5, 0.5); }).then(function(rm){
          S.stemOnsets=rs.onsets||[]; S.stemEvents=rs.events||[];
          var out = rm && {hits:mergeHits(rs.hits, rm.hits, rs.onsets||[], rs.model==='real'), bpm:rs.bpm||rm.bpm, beats:(rs.beats&&rs.beats.length?rs.beats:rm.beats)||[]};
          if(out && token===S.fileToken) anaPut(S.songKey, {hits:out.hits, bpm:out.bpm, beats:out.beats, stemOnsets:S.stemOnsets, stemEvents:S.stemEvents});
          return out;
        });
      });
      });
    }).then(function(res){
      if(!res || token!==S.fileToken) return;
      S.loading=false; S.hits=res.hits; S.bpm=res.bpm; S.beats=res.beats||[]; loadCorrections(); buildTimeline(); overlay(false); enableControls(true); updateInfo();
    });
  }).catch(function(err){
    if(token!==S.fileToken) return;
    S.loading=false; overlay(false); setMsg(t('openFailed')+(err && err.message || err)); if(window.reportProblem) reportProblem('open file', err, true, t('openFailed')+(err && err.message || err));
  });
}

// ---------------- drum separation (Open-Unmix UMX-HQ drums, MIT, via onnxruntime-web) ----------------
var SEP_SR=44100;
function to44k(buf){
  // stereo at 44.1 kHz, the rate the separation model was trained on
  if(buf.sampleRate===SEP_SR){
    var l=new Float32Array(buf.getChannelData(0)), r=buf.numberOfChannels>1?new Float32Array(buf.getChannelData(1)):l.slice();
    return Promise.resolve({left:l,right:r});
  }
  var OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  var oac=new OAC(2, Math.ceil(buf.duration*SEP_SR), SEP_SR), s=oac.createBufferSource();
  s.buffer=buf; s.connect(oac.destination); s.start(0);
  return new Promise(function(res,rej){
    var done=function(rb){ res({left:new Float32Array(rb.getChannelData(0)), right:new Float32Array(rb.getChannelData(1))}); };
    oac.oncomplete=function(e){ done(e.renderedBuffer); };
    try{ var p=oac.startRendering(); if(p&&p.then) p.then(done,rej); }catch(e){ rej(e); }
  });
}
function songKey(buf){
  var d=buf.getChannelData(0), h=2166136261, step=Math.max(1,Math.floor(d.length/4096));
  for(var i=0;i<d.length;i+=step){ h^=Math.round(d[i]*32767)&0xffff; h=Math.imul(h,16777619); }
  return 'umxhq-v1-'+buf.sampleRate+'-'+buf.length+'-'+(h>>>0);
}
function stemDB(){
  return new Promise(function(res){
    try{ var rq=indexedDB.open('drum-stems',1);
      rq.onupgradeneeded=function(){ rq.result.createObjectStore('stems'); };
      rq.onsuccess=function(){ res(rq.result); }; rq.onerror=function(){ res(null); };
    }catch(e){ res(null); }
  });
}
function stemGet(db,key){ return new Promise(function(res){ if(!db) return res(null);
  try{ var q=db.transaction('stems','readonly').objectStore('stems').get(key); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ res(null); }; }catch(e){ res(null); } }); }
function stemPut(db,key,val){ if(!db) return; try{ db.transaction('stems','readwrite').objectStore('stems').put(val,key); }catch(e){} }
// ---------------- my songs: the files you opened, kept on the phone so they reopen instantly ----------------
// Two stores: 'files' (the song file itself, newest first, at most SONG_MAX) and 'analysis' (the hits found,
// so the detector does not run again). Nothing leaves the phone. Removing a song also removes its drum track.
var SONG_MAX=12, SONG_MAX_BYTES=80*1024*1024;
var ANA_VER=(function(){ var x=document.getElementById('dsp'); return 'a1-'+(x?x.textContent.length:0); })();
var songDBp=null;
function songDB(){
  if(songDBp) return songDBp;
  songDBp=new Promise(function(res){
    try{ var rq=indexedDB.open('stikkodrum-songs',1);
      rq.onupgradeneeded=function(){ var d=rq.result; d.createObjectStore('files'); d.createObjectStore('analysis'); };
      rq.onsuccess=function(){ res(rq.result); }; rq.onerror=function(){ res(null); };
    }catch(e){ res(null); }
  });
  return songDBp;
}
function idbReq(store, mode, fn){
  return songDB().then(function(db){ return new Promise(function(res){
    if(!db) return res(null);
    try{ var q=fn(db.transaction(store,mode).objectStore(store)); if(!q){ res(null); return; } q.onsuccess=function(){ res(q.result===undefined?null:q.result); }; q.onerror=function(){ res(null); }; }
    catch(e){ res(null); } }); });
}
function anaGet(key){ return idbReq('analysis','readonly',function(st){ return st.get(key); }).then(function(a){ return a && a.ver===ANA_VER ? a : null; }); }
function anaPut(key, a){ a.ver=ANA_VER; return idbReq('analysis','readwrite',function(st){ return st.put(a,key); }); }
function songId(f){ return (f.name||'song')+'|'+(f.size||0)+'|'+(f.lastModified||0); }
function songList(){ return idbReq('files','readonly',function(st){ return st.getAll ? st.getAll() : null; }).then(function(l){ return (l||[]).sort(function(a,b){ return b.last-a.last; }); }); }
function songSave(file, key, dur, id){
  if(!file || !file.size || file.size>SONG_MAX_BYTES) return;
  id=id||songId(file); var now=Date.now();
  idbReq('files','readonly',function(st){ return st.get(id); }).then(function(old){
    var rec=old || {id:id, name:file.name, size:file.size, added:now, file:file};
    rec.last=now; rec.key=key; rec.dur=dur; S.songId=id;
    return idbReq('files','readwrite',function(st){ return st.put(rec,id); });
  }).then(function(){ return songList(); }).then(function(l){
    l.slice(SONG_MAX).forEach(function(r){ songRemove(r); });
    renderSongs();
  });
}
function songRemove(rec){
  var p=[idbReq('files','readwrite',function(st){ return st.delete(rec.id); })];
  if(rec.key){
    p.push(idbReq('analysis','readwrite',function(st){ return st.delete(rec.key); }));
    p.push(stemDB().then(function(db){ if(db) try{ db.transaction('stems','readwrite').objectStore('stems').delete(rec.key); }catch(e){} }));
  }
  return Promise.all(p);
}
function renderSongs(){
  songList().then(function(l){
    var box=$('songList'); box.textContent='';
    $('mySongs').hidden=!l.length;
    l.forEach(function(r){
      var row=document.createElement('div'); row.className='song'+(r.id===S.songId?' cur':''); row.setAttribute('role','listitem');
      var b=document.createElement('button'); b.type='button'; b.className='open';
      var nm=document.createElement('span'); nm.className='nm'; nm.textContent=r.name.replace(/\.[^.]+$/,''); b.appendChild(nm);
      var mt=document.createElement('span'); mt.className='meta'; mt.textContent=fmt(r.dur||0)+' · '+t('ready'); b.appendChild(mt);
      b.addEventListener('click', function(){
        idbReq('files','readonly',function(st){ return st.get(r.id); }).then(function(rec){
          var f=rec && rec.file;
          if(!f){ setMsg(t('songGone')); songRemove(r).then(renderSongs); return; }
          if(!(f instanceof File)){ try{ f=new File([f], rec.name, {type:f.type||''}); }catch(e){ f.name=rec.name; } }
          loadFile(f, r.id);
        });
      });
      var x=document.createElement('button'); x.type='button'; x.className='del'; x.textContent='×'; x.setAttribute('aria-label', t('removeSong')+': '+r.name);
      x.addEventListener('click', function(){ songRemove(r).then(renderSongs); });
      row.appendChild(b); row.appendChild(x); box.appendChild(row);
    });
  });
}
if(navigator.storage && navigator.storage.persist) try{ navigator.storage.persist(); }catch(e){}
renderSongs();

function makeBuffer(left,right,sr){
  var b=S.ctx.createBuffer(2,left.length,sr); b.getChannelData(0).set(left); b.getChannelData(1).set(right); return b;
}
function separateDrums(buf, token){
  if(!window.Worker || !window.WebAssembly){ S.sepWhy='no Worker/WebAssembly'; return Promise.resolve(null); }
  var key=songKey(buf), dbP=stemDB();
  overlay(true,t('separating'),0.05);
  return dbP.then(function(db){ return stemGet(db,key).then(function(c){ return {db:db,cached:c}; }); }).then(function(o){
    if(o.cached) return makeBuffer(o.cached.left,o.cached.right,o.cached.sampleRate||SEP_SR);
    return to44k(buf).then(function(mix){
      if(token!==S.fileToken) return null;
      return new Promise(function(res){
        var w; try{ w=new Worker('separator-worker.js'); }catch(e){ S.sepWhy='worker: '+e.message; return res(null); }
        S.sepWorker=w;
        w.onmessage=function(e){ var m=e.data;
          if(token!==S.fileToken){ w.terminate(); return res(null); }
          if(m.type==='progress') overlay(true, m.progress<0.18?t('loadingModel'):t('separating'), 0.05+0.75*m.progress);
          else if(m.type==='done'){ w.terminate(); S.sepWorker=null; stemPut(o.db,key,{left:m.left,right:m.right,sampleRate:m.sampleRate}); res(makeBuffer(m.left,m.right,m.sampleRate)); }
          else if(m.type==='error'){ w.terminate(); S.sepWorker=null; console.warn('separation failed',m.message); S.sepWhy='model: '+m.message; res(null); }
        };
        w.onerror=function(e){ try{w.terminate();}catch(_){} console.warn('separator worker error',e.message); S.sepWhy='worker error: '+e.message; res(null); };
        w.postMessage({id:token,left:mix.left,right:mix.right},[mix.left.buffer,mix.right.buffer]);
      });
    });
  }).catch(function(e){ console.warn('separation unavailable',e); S.sepWhy='unavailable: '+(e&&e.message||e); return null; });
}
// kick / snare / hi-hat from the drum track; toms and cymbals from the full song.
// Where the full song hears a tom, a snare or kick the drum track placed at that moment is the same tom.
function mergeHits(stemHits, mixHits, stemOnsets, stemAll){
  if(stemAll) return mergeStemAll(stemHits, mixHits, stemOnsets);
  var near=function(arr,t,ds){ return arr.some(function(h){ return ds.indexOf(h.d)>=0 && Math.abs(h.t-t)<0.03; }); };
  // a tom from the full song counts only if the drum track also has an attack there (vocals and synths ring like toms)
  var toms=mixHits.filter(function(h){ return h.d>=4 && h.d<=6 && stemOnsets.some(function(o){ return Math.abs(o-h.t)<0.04; }); });
  var out=stemHits.filter(function(h){
    if(h.d>=4) return false;
    if((h.d===1||h.d===0) && near(toms,h.t,[4,5,6]) && !near(mixHits,h.t,[h.d])) return false;
    return true;
  });
  var cyms=mixHits.filter(function(h){ return h.d>=7 && stemHits.some(function(x){ return Math.abs(x.t-h.t)<0.03; }); });
  // the same cymbal heard as a hi-hat in the drum track: keep the full song's reading
  out=out.filter(function(h){ return !((h.d===2||h.d===3) && cyms.some(function(c){ return Math.abs(c.t-h.t)<0.03; })); });
  toms.forEach(function(h){ out.push(h); }); cyms.forEach(function(h){ out.push(h); });
  out.sort(function(a,b){ return a.t-b.t || a.d-b.d; });
  return out;
}
// with the network trained on real drumming, the drum track decides every drum; the full song only adds a
// crash (or tom) that the separation lost, where the drum track still has an attack and nothing similar
var MERGE_ADD = {crash:true, tom:false};
function mergeStemAll(stemHits, mixHits, stemOnsets){
  var fam=function(d){ return d>=4&&d<=6 ? 'tom' : (d>=8 ? 'crash' : (d===7 ? 'ride' : null)); };
  var out=stemHits.slice();
  mixHits.forEach(function(h){ var f=fam(h.d); if(!f || !MERGE_ADD[f]) return;
    if(!stemOnsets.some(function(o){ return Math.abs(o-h.t)<0.04; })) return;
    if(out.some(function(x){ var g=fam(x.d); return g && Math.abs(x.t-h.t)<0.05 && (g===f || (g==='ride'&&f==='crash')); })) return;
    out.push(h); });
  out.sort(function(a,b){ return a.t-b.t || a.d-b.d; });
  return out;
}
// "drums only", cleaned: the separated drum track still carries a little of the voice, bass and instruments,
// mostly audible between hits. Open the track at every attack the detector found, let it ring as long as that
// drum rings, and turn it down by 20 dB in between.
var RING={0:0.14, 1:0.18, 2:0.07, 3:0.45, 4:0.35, 5:0.35, 6:0.4, 7:0.8, 8:1.2, 9:1.2};
// spectral re-mask, in a background worker: wherever the rest of the song is stronger than the drums at a given
// frequency and moment, that spot of the drum track is turned down (Wiener mask |D|^2 / (|D|^2 + |R|^2))
var REMASK_SRC = function(){
  var N=2048, H=512, win=new Float32Array(N); for(var i=0;i<N;i++) win[i]=0.5-0.5*Math.cos(2*Math.PI*i/N);
  var rev=new Uint32Array(N), bits=11; for(i=0;i<N;i++){ var r=0,v=i; for(var k=0;k<bits;k++){ r=(r<<1)|(v&1); v>>=1; } rev[i]=r; }
  var cs=new Float64Array(N/2), sn=new Float64Array(N/2); for(i=0;i<N/2;i++){ cs[i]=Math.cos(2*Math.PI*i/N); sn[i]=Math.sin(2*Math.PI*i/N); }
  function fft(re,im,inv){ for(var i=0;i<N;i++){ var j=rev[i]; if(j>i){ var t=re[i]; re[i]=re[j]; re[j]=t; t=im[i]; im[i]=im[j]; im[j]=t; } }
    for(var size=2;size<=N;size<<=1){ var hs=size>>1, step=N/size; for(var s=0;s<N;s+=size){ for(var j2=s,k=0;j2<s+hs;j2++,k+=step){ var l=j2+hs, c=cs[k], si=inv?-sn[k]:sn[k];
      var tr=re[l]*c+im[l]*si, ti=im[l]*c-re[l]*si; re[l]=re[j2]-tr; im[l]=im[j2]-ti; re[j2]+=tr; im[j2]+=ti; } } } }
  onmessage=function(e){
    var d=e.data, out=[], chs=d.drums.length;
    for(var ch=0;ch<chs;ch++){
      var x=d.drums[ch], m=d.mix[ch], n=x.length, y=new Float32Array(n), norm=new Float32Array(n);
      var dr=new Float64Array(N), di=new Float64Array(N), rr=new Float64Array(N), ri=new Float64Array(N);
      for(var p=-N+H;p<n;p+=H){
        for(var i=0;i<N;i++){ var q=p+i, xv=(q>=0&&q<n)?x[q]:0, mv=(q>=0&&q<n&&q<m.length)?m[q]:0; dr[i]=xv*win[i]; di[i]=0; rr[i]=(mv-xv)*win[i]; ri[i]=0; }
        fft(dr,di,false); fft(rr,ri,false);
        for(i=0;i<N;i++){ var pd=dr[i]*dr[i]+di[i]*di[i], pr=rr[i]*rr[i]+ri[i]*ri[i], g=pd/(pd+pr+1e-12); dr[i]*=g; di[i]*=g; }
        fft(dr,di,true);
        for(i=0;i<N;i++){ q=p+i; if(q>=0&&q<n){ y[q]+=dr[i]/N*win[i]; norm[q]+=win[i]*win[i]; } }
        if(((p/H)|0)%400===0) postMessage({type:'progress', p:(ch+(p+N)/n)/chs});
      }
      for(i=0;i<n;i++) if(norm[i]>1e-6) y[i]/=norm[i];
      out.push(y);
    }
    postMessage({type:'done', out:out}, out.map(function(a){return a.buffer;}));
  };
};
function remaskDrums(){
  return to44k(S.buffer).then(function(mix){
    var st=S.stem, drums=[new Float32Array(st.getChannelData(0)), new Float32Array(st.getChannelData(1))];
    return new Promise(function(res){
      var url=URL.createObjectURL(new Blob(['('+REMASK_SRC.toString()+')()'],{type:'text/javascript'})), w;
      try{ w=new Worker(url); }catch(e){ return res(null); }
      w.onmessage=function(e){ var m=e.data;
        if(m.type==='progress') overlay(true,t('cleaning'),0.05+0.9*m.p);
        else if(m.type==='done'){ w.terminate(); URL.revokeObjectURL(url); res(m.out); } };
      w.onerror=function(){ try{w.terminate();}catch(_){} res(null); };
      w.postMessage({drums:drums, mix:[mix.left,mix.right]}, [drums[0].buffer,drums[1].buffer,mix.left.buffer,mix.right.buffer]);
    });
  });
}
// ---------------- practice: slower without changing pitch, and loop a part ----------------
// WSOLA time-stretch, in a background worker: the song is cut into overlapping 46 ms pieces that are laid
// further apart; each piece is shifted a little (up to 9 ms) to line up with the one before it, so the
// sound keeps its pitch and stays smooth. Both channels use the same shifts.
var STRETCH_SRC = function(){
  self.onmessage=function(e){
    var L=e.data.L, R=e.data.R, rate=e.data.rate, sr=e.data.sr;
    var N=sr>30000?1024:512, Hs=N/2, Ha=Hs*rate, tol=Math.round(N*0.19), n=L.length;
    var outLen=Math.ceil(n/rate)+N, oL=new Float32Array(outLen), oR=new Float32Array(outLen), win=new Float32Array(N), i, k;
    for(i=0;i<N;i++) win[i]=0.5-0.5*Math.cos(2*Math.PI*i/N);
    var M=new Float32Array(n); for(i=0;i<n;i++) M[i]=L[i]+R[i];
    var frames=Math.floor((outLen-N)/Hs), prev=0, D=4, Lc=Hs;
    function corr(a,b,step){ var s=0; for(var j=0;j<Lc;j+=step) s+=M[a+j]*M[b+j]; return s; }
    for(k=0;k<frames;k++){
      var target=Math.round(k*Ha), pos=target;
      if(k>0){
        var nat=prev+Hs, lo=Math.max(0,target-tol), hi=Math.min(n-N-1,target+tol), best=-Infinity, bp=target;
        if(nat+Lc<n && hi>lo){
          for(var d=lo; d<=hi; d+=D){ var c=corr(nat,d,4); if(c>best){best=c;bp=d;} }
          var lo2=Math.max(lo,bp-D+1), hi2=Math.min(hi,bp+D-1); best=-Infinity;
          for(d=lo2; d<=hi2; d++){ c=corr(nat,d,2); if(c>best){best=c;pos=d;} }
        }
      }
      if(pos+N>n) break;
      var o=k*Hs;
      for(i=0;i<N;i++){ var w=win[i]; oL[o+i]+=L[pos+i]*w; oR[o+i]+=R[pos+i]*w; }
      prev=pos;
      if(k%400===0) self.postMessage({type:'progress', p:k/frames});
    }
    var len=Math.min(outLen, Math.round(n/rate));
    self.postMessage({type:'done', L:oL.subarray(0,len).slice(), R:oR.subarray(0,len).slice()});
  };
};
var SPEEDS=[1,0.9,0.75,0.6,0.5], LAND_MQ=window.matchMedia('(orientation: landscape) and (max-height: 540px)');
if(LAND_MQ.addEventListener) LAND_MQ.addEventListener('change', function(){ paintLoop(); });
S.rate=1; S.str=[]; S.loop=null;
function stretchFind(base, rate){ for(var i=0;i<S.str.length;i++) if(S.str[i].base===base && S.str[i].rate===rate) return S.str[i].buf; return null; }
function stretchedOrPlain(){ var base=playBuffer(), r=S.rate||1; return r===1 ? base : (stretchFind(base,r) || base); }
function prepareStretch(){
  var base=playBuffer(), rate=S.rate||1;
  if(rate===1 || stretchFind(base,rate)) return Promise.resolve(true);
  var L=new Float32Array(base.getChannelData(0)), R=new Float32Array(base.numberOfChannels>1?base.getChannelData(1):base.getChannelData(0));
  var label=t('slowing').replace('{n}', Math.round(rate*100)+'%');
  overlay(true,label,0.02);
  return new Promise(function(res){
    var url=URL.createObjectURL(new Blob(['('+STRETCH_SRC.toString()+')()'],{type:'text/javascript'})), w;
    try{ w=new Worker(url); }catch(e){ overlay(false); return res(false); }
    S.strWorker=w;
    w.onmessage=function(e){ var m=e.data;
      if(m.type==='progress') overlay(true,label,0.02+0.96*m.p);
      else if(m.type==='done'){ w.terminate(); URL.revokeObjectURL(url); S.strWorker=null;
        var b=S.ctx.createBuffer(2,m.L.length,base.sampleRate); b.getChannelData(0).set(m.L); b.getChannelData(1).set(m.R);
        S.str=S.str.filter(function(x){ return x.rate===rate; }).slice(-1);     // keep memory low: this speed only
        S.str.push({base:base, rate:rate, buf:b}); overlay(false); res(true); } };
    w.onerror=function(){ try{w.terminate();}catch(_){} S.strWorker=null; overlay(false); res(false); };
    w.postMessage({L:L, R:R, rate:rate, sr:base.sampleRate}, [L.buffer, R.buffer]);
  });
}
// changing speed or loop while playing: carry on from the same spot of the song
function restartAt(pos){ var was=S.playing; if(was){ killSrc(); S.playing=false; } S.offset=pos; if(was) play(); }
function setSpeed(r){
  var pos=heardPos(performance.now());
  S.rate=r; $('speedVal').textContent=Math.round(r*100)+'%'; $('speedBtn').classList.toggle('on', r!==1);
  try{ localStorage.setItem('speed', String(r)); }catch(e){}
  if(S.mode!=='buffer') return;
  var was=S.playing; if(was){ killSrc(); S.playing=false; setPlayIcon(); } S.offset=pos;
  prepareStretch().then(function(ok){ if(!ok){ S.rate=1; $('speedVal').textContent='100%'; $('speedBtn').classList.remove('on'); } if(was) play(); });
}
$('speedBtn').addEventListener('click', function(){ var i=SPEEDS.indexOf(S.rate||1); setSpeed(SPEEDS[(i+1)%SPEEDS.length]); });
// loop: first tap marks the start, second the end, third clears. Both ends move to the nearest hit,
// slightly before it, so the part starts on a beat and ends just before the next one.
function snapToHit(t){
  var best=null, bd=0.2; (S.hits||[]).forEach(function(h){ var d=Math.abs(h.t-t); if(d<bd){ bd=d; best=h.t; } });
  return Math.max(0, (best===null?t:best)-0.03);
}
function paintLoop(){
  var L=S.loop, band=$('loopBand'), btn=$('loopBtn');
  btn.setAttribute('aria-pressed', L&&L.b?'true':'false'); btn.classList.toggle('on', !!(L&&!L.b));
  $('loopLbl').textContent = !L ? t('loop') : (!L.b ? t('loopSetA') : (LAND_MQ.matches?'':t('loopOn')+' ')+'\u2066'+fmt(L.a)+'–'+fmt(L.b)+'\u2069');
  if(!L || !S.duration){ band.hidden=true; return; }
  var a=L.a/S.duration, b=(L.b||L.a+0.3)/S.duration;
  band.hidden=false; band.style.left=(a*100)+'%'; band.style.width=Math.max(0.8,(b-a)*100)+'%';
}
$('loopBtn').addEventListener('click', function(){
  if(S.mode!=='buffer') return;
  var pos=heardPos(performance.now())-S.syncMs/1000*(S.playRate||1);
  if(!S.loop){ S.loop={a:snapToHit(pos)}; setMsg(t('loopHintA')); }
  else if(!S.loop.b){
    var b=snapToHit(pos); if(b<S.loop.a){ var x=S.loop.a; S.loop.a=b; b=x; }
    if(b-S.loop.a<0.5){ setMsg(t('loopShort')); return; }
    S.loop.b=b; setMsg(t('loopHintOn')); paintLoop(); restartAt(S.playing ? S.loop.a : S.loop.a); return;
  } else { var p2=heardPos(performance.now()); S.loop=null; setMsg(''); paintLoop(); restartAt(p2); return; }
  paintLoop();
});
try{ var sp=+localStorage.getItem('speed'); if(SPEEDS.indexOf(sp)>0){ S.rate=sp; $('speedVal').textContent=Math.round(sp*100)+'%'; $('speedBtn').classList.add('on'); } }catch(e){}

function gateDrums(L,R,sr){
  // open the track at every attack, let it ring as long as that drum rings, 20 dB down in between
  var n=L.length, floor=0.1, env=new Float32Array(n).fill(floor);
  var on=(S.stemOnsets||[]).slice(); S.hits.forEach(function(h){ on.push(h.t); }); on.sort(function(a,b){return a-b;});
  var hi=0;
  on.forEach(function(tt){
    while(hi<S.hits.length && S.hits[hi].t<tt-0.04) hi++;
    var dec=0, t0=null;
    for(var j=hi;j<S.hits.length && S.hits[j].t<=tt+0.04;j++){ dec=Math.max(dec,RING[S.hits[j].d]||0.18); if(t0===null||S.hits[j].t<t0) t0=S.hits[j].t; }
    if(!dec) dec=0.18; if(t0===null) t0=tt-0.012;
    var i0=Math.max(0,Math.round((t0-0.01)*sr)), att=Math.round(0.004*sr), tau=dec*sr, end=Math.min(n, i0+att+Math.round(dec*5*sr));
    for(var i=i0;i<end;i++){ var k=i-i0, g = k<att ? floor+(1-floor)*k/att : floor+(1-floor)*Math.exp(-(k-att)/tau); if(g>env[i]) env[i]=g; }
  });
  for(var i=0;i<n;i++){ L[i]*=env[i]; R[i]*=env[i]; }
}
function cleanDrumBuffer(){
  if(S.clean) return Promise.resolve(S.clean);
  if(S.cleaning) return S.cleaning;
  overlay(true,t('cleaning'),0.05);
  var ready = S.remask ? Promise.resolve(S.remask) : remaskDrums().then(function(out){ S.remask=out; return out; });
  S.cleaning=ready.then(function(out){
    var st=S.stem, L=out?new Float32Array(out[0]):new Float32Array(st.getChannelData(0)), R=out?new Float32Array(out[1]):new Float32Array(st.getChannelData(1));
    gateDrums(L,R,st.sampleRate);
    // the cleanup lowers the drums a little: bring the level back up, without clipping
    var pk=0; for(var i=0;i<L.length;i++){ var a=Math.abs(L[i]), b=Math.abs(R[i]); if(a>pk) pk=a; if(b>pk) pk=b; }
    var g=Math.min(1.5, pk>0?0.97/pk:1); if(g>1) for(i=0;i<L.length;i++){ L[i]*=g; R[i]*=g; }
    S.clean=makeBuffer(L,R,st.sampleRate); S.cleaning=null; overlay(false); return S.clean;
  }).catch(function(){ S.cleaning=null; overlay(false); return null; });
  return S.cleaning;
}
// "no drums" track = song minus the separated drums, built only when first asked for
function restBuffer(){
  if(S.rest) return Promise.resolve(S.rest);
  return to44k(S.buffer).then(function(mix){
    var st=S.stem, n=Math.min(st.length,mix.left.length), L=new Float32Array(n), R=new Float32Array(n), a=st.getChannelData(0), b=st.getChannelData(1);
    for(var i=0;i<n;i++){ L[i]=mix.left[i]-a[i]; R[i]=mix.right[i]-b[i]; }
    S.rest=makeBuffer(L,R,SEP_SR); return S.rest;
  });
}
var LISTEN='mix';
function setListen(mode, silent){
  LISTEN=mode;
  Array.prototype.forEach.call(document.querySelectorAll('#listen button'), function(b){ b.setAttribute('aria-pressed', b.dataset.mode===mode?'true':'false'); });
  if(silent) return;
  var go=function(){ if(S.playing){ var pos=heardPos(performance.now()); killSrc(); S.playing=false; S.offset=pos; play(); } };
  if(mode==='rest' && !S.rest){ restBuffer().then(go); }
  else if(mode==='drums' && S.stem && !S.clean){ cleanDrumBuffer().then(go); }
  else go();
}
function playBuffer(){ if(LISTEN==='drums' && S.stem) return S.clean||S.stem; if(LISTEN==='rest' && S.rest) return S.rest; return S.buffer; }
Array.prototype.forEach.call(document.querySelectorAll('#listen button'), function(b){ b.addEventListener('click', function(){ setListen(b.dataset.mode); }); });

function toMono(buf){
  // plain channel average at the file's own rate; the worker resamples with its own filter so results
  // don't depend on each browser's built-in resampler (some roll off the hi-hat band)
  var n=buf.length, ch=buf.numberOfChannels, m=new Float32Array(n);
  if(ch===1) m.set(buf.getChannelData(0));
  else for(var c=0;c<ch;c++){ var d=buf.getChannelData(c); for(var i=0;i<n;i++) m[i]+=d[i]/ch; }
  return Promise.resolve({data:m, sr:buf.sampleRate});
}
function runWorker(samples, sr, token, isStem, p0, pw){
  p0=p0||0; pw=pw||1;
  return new Promise(function(res,rej){
    if(S.worker){ S.worker.terminate(); }
    var url = URL.createObjectURL(new Blob([$('dsp').textContent],{type:'text/javascript'}));
    var w = new Worker(url); S.worker=w;
    w.onmessage=function(e){
      var m=e.data; if(token!==S.fileToken){ w.terminate(); return; }
      if(m.type==='progress') overlay(true,t('analyzing'),0.05+0.95*(p0+pw*m.p));
      else if(m.type==='done'){ w.terminate(); S.worker=null; URL.revokeObjectURL(url); res(m); }
      else if(m.type==='error'){ w.terminate(); S.worker=null; rej(new Error(m.message)); }
    };
    w.onerror=function(e){ rej(new Error(e.message||'worker error')); };
    w.postMessage({samples:samples, sr:sr, stem:!!isStem}, [samples.buffer]);
  });
}

// ---------------- timeline (hands, feet, drums) ----------------
function clearTimeline(){
  S.hits=[]; S.bpm=0; S.byEl={}; Object.keys(GEOM).forEach(function(k){ S.byEl[k]=[]; });
  S.hands={L:[],R:[]}; S.kicks=[]; S.hats=[]; S.beats=[]; resetPointers(); S.lastHitIdx=-1; showName(-1);
  updateInfo();
}
function buildTimeline(){
  var hits=S.hits; Object.keys(GEOM).forEach(function(k){ S.byEl[k]=[]; });
  S.kicks=[]; S.hats=[];
  hits.forEach(function(h){ S.byEl[EL_OF[h.d]].push(h); if(h.d===0) S.kicks.push(h); if(h.d===2||h.d===3) S.hats.push(h); });
  S.hands=assignHands(hits); resetPointers();
  if(window.K3) K3.prep();
}
function assignHands(hits){
  var L=[],R=[], last={L:-9,R:-9}, runHand=null, runT=-9, i=0;
  var isDrum=function(d){ return d===1 || (d>=4 && d<=6); };          // snare and toms: the hands' "run" instruments
  var cymT=hits.filter(function(h){ return h.d===2||h.d===3||h.d===7; }).map(function(h){ return h.t; });
  function cymNear(t){ for(var k=0;k<cymT.length;k++){ var d=cymT[k]-t; if(d>0.18) break; if(Math.abs(d)<=0.18 && Math.abs(d)>0.03) return true; } return false; }
  function push(hand,h){ (hand==='L'?L:R).push({t:h.t,d:h.d,v:h.v}); last[hand]=h.t; if(isDrum(h.d)){ runHand=hand; runT=h.t; } }
  while(i<hits.length){
    var j=i, g=[], t=hits[i].t;
    while(j<hits.length && hits[j].t-t<0.03){ if(hits[j].d!==0) g.push(hits[j]); j++; }
    g.sort(function(a,b){return PRIO[a.d]-PRIO[b.d];});
    if(g.length===1){
      var h=g[0], hand=PREF[h.d];
      if(isDrum(h.d)){
        if(t-runT<0.3 && runHand) hand = runHand==='L'?'R':'L';      // fills and rolls: alternate right-left
        else hand = cymNear(t) ? 'L' : 'R';                            // groove: right keeps the hi-hat/ride, left plays the snare
      } else {
        var other=hand==='L'?'R':'L';
        if(t-last[hand]<0.085 && t-last[other]>t-last[hand]) hand=other;
        else if(hand==='R' && runHand==='R' && t-runT<0.12) hand='L';  // right hand is busy in a fill
      }
      push(hand,h);
    } else if(g.length>=2){
      var a=g[0], b=g[1], ha=PREF[a.d], hb=PREF[b.d];
      if(ha===hb){ if(X_OF[a.d]<=X_OF[b.d]){ha='L';hb='R';} else {ha='R';hb='L';} }
      if(b.d===2||b.d===3){ hb='R'; ha='L'; }
      push(ha,a); push(hb,b);
    }
    i=j;
  }
  return {L:L,R:R};
}
function resetPointers(){ S.ptr={}; }
// first index with t > v (binary search when jumping backwards, linear when moving forward)
function adv(key, arr, v){
  var p=S.ptr[key];
  if(p===undefined || p>arr.length || (p>0 && arr[p-1].t>v)){ var l=0,h=arr.length; while(l<h){ var m=(l+h)>>1; if(arr[m].t<=v) l=m+1; else h=m; } p=l; }
  else while(p<arr.length && arr[p].t<=v) p++;
  S.ptr[key]=p; return p;
}

// ---------------- audio clock ----------------
// Maps performance.now() to "the AudioContext time the listener is hearing right now".
// Raw readings jitter by a render quantum or more, so the offset is smoothed.
function updateClock(){
  var c=S.ctx; if(!c || c.state!=='running') return;
  var now=performance.now(), heard=c.currentTime-(c.outputLatency||0)-(c.baseLatency||0);
  if(c.getOutputTimestamp){
    try{ var ts=c.getOutputTimestamp();
      if(ts && ts.contextTime>0 && ts.performanceTime>0){
        var h2=ts.contextTime+(now-ts.performanceTime)/1000;
        if(Math.abs(h2-heard)<0.5) heard=h2;
      } }catch(e){}
  }
  S.diag={ol:c.outputLatency, bl:c.baseLatency, simple:c.currentTime-(c.outputLatency||0)-(c.baseLatency||0), ts:heard, sr:c.sampleRate};
  var off=heard-now/1000;
  if(S.clkOff===null || Math.abs(off-S.clkOff)>0.08) S.clkOff=off; else S.clkOff+=0.04*(off-S.clkOff);
}
function heardCtxAt(perfMs){ return S.clkOff===null ? S.ctx.currentTime : perfMs/1000+S.clkOff; }
// song position the listener hears at a given performance time
function heardPos(perfMs){
  if(S.mode==='live') return S.media ? S.media.currentTime : 0;
  if(!S.playing) return S.offset;
  // slowed down, an attack sounds a few ms before its exact place (measured in test/stretch.js): the kit follows the sound
  var r=S.playRate||1, lead=r===1?0:({0.9:0.001,0.75:0.005,0.6:0.006,0.5:0.015}[r]||0);
  var p=(heardCtxAt(perfMs)-S.startCtx+lead)*r+S.offset, L=S.playLoop;
  if(L && p>=L.b){ var len=L.b-L.a; p=L.a+((p-L.a)%len); }
  return Math.min(S.duration, Math.max(S.offset>0 && p<S.offset && !L ? S.offset : 0, p));
}

// ---------------- playback ----------------
function enableControls(on){ ['playBtn','stopBtn','seek','backBtn','fwdBtn'].forEach(function(id){ $(id).disabled=!on; }); $('editBtn').disabled=!on || S.mode!=='buffer'; $('practice').hidden=!on || S.mode!=='buffer';
  // once a song is open, the player moves up under the kit and the song picker becomes a small "another song" button
  document.querySelector('.wrap').classList.toggle('has-song', !!on);
  var pk=document.querySelector('.file [data-i18n]'); if(pk){ pk.setAttribute('data-i18n', on?'pickOther':'pick'); pk.textContent=t(on?'pickOther':'pick'); } }
function play(){
  var c=ensureCtx(); if(c.state!=='running') c.resume();
  if(S.mode==='buffer'){
    if((S.rate||1)!==1 && !stretchFind(playBuffer(), S.rate)){ prepareStretch().then(function(ok){ if(!ok) S.rate=1; play(); }); return; }
    if(S.offset>=S.duration-0.05 && !(S.loop&&S.loop.b)) S.offset=0;
    var rate=S.rate||1, src=c.createBufferSource(); src.buffer=stretchedOrPlain(); src.connect(c.destination);
    var L=S.loop && S.loop.b ? S.loop : null;
    if(L && (S.offset<L.a || S.offset>=L.b-0.02)) S.offset=L.a;
    if(L){ src.loop=true; src.loopStart=L.a/rate; src.loopEnd=L.b/rate; }
    S.startCtx=c.currentTime+0.08; S.playRate=rate; S.playLoop=L; src.start(S.startCtx, S.offset/rate);
    src.onended=function(){ if(S.src===src){ S.src=null; S.playing=false; S.offset=S.duration; setPlayIcon(); } };
    S.src=src; S.playing=true; S.clkOff=null;
  } else if(S.mode==='live'){ S.media.play(); S.playing=true; }
  setPlayIcon();
}
function pause(){
  if(S.mode==='buffer'){ var pos=heardPos(performance.now()); killSrc(); S.offset=pos; }
  else if(S.mode==='live' && S.media) S.media.pause();
  S.playing=false; setPlayIcon();
}
function killSrc(){ if(S.src){ var s=S.src; S.src=null; try{s.onended=null; s.stop();}catch(e){} } }
function stopAll(){
  killSrc(); if(S.sepWorker){ try{S.sepWorker.terminate();}catch(e){} S.sepWorker=null; } if(S.media){ try{S.media.pause();}catch(e){} }
  S.playing=false; S.offset=0; if(S.mode==='live'&&S.media) S.media.currentTime=0;
  resetPointers(); setPlayIcon();
}
function seekTo(t){
  t=Math.max(0,Math.min(S.duration||0,t));
  if(S.mode==='buffer'){ var was=S.playing; if(was){ killSrc(); S.playing=false; } S.offset=t; if(was) play(); }
  else if(S.mode==='live'){ S.media.currentTime=t; clearLiveHits(); }
  resetPointers();
}
function setPlayIcon(){ $('icPlay').style.display=S.playing?'none':''; $('icPause').style.display=S.playing?'':'none'; }
$('playBtn').addEventListener('click', function(){
  if(!S.playing && S.mixOthers){
    // a song inside the app needs full playback audio: in mixing mode iOS lets the silent switch mute it
    S.mixOthers=false; $('mixOthers').checked=false; $('mixHint').hidden=true;
    try{ localStorage.setItem('mixOthers','0'); }catch(e){}
    rebuildAudio();
    setMsg(t('mixOff'));
  }
  S.playing?pause():play();
});
$('stopBtn').addEventListener('click', function(){ stopAll(); });
// the demo song: a real drummer (E-GMD, CC BY 4.0) with a band part made for the app; opens like any song
$('demoBtn').addEventListener('click', function(){
  ensureCtx();
  function get(u, how){ return fetch(u).then(function(r){ if(!r.ok) throw new Error(r.status); return r[how](); }); }
  Promise.all([get('demo/demo.mp3','blob'), get('demo/demo.json','json')]).then(function(x){
    var b=x[0], d=x[1], f; try{ f=new File([b], t('demoName'), {type:'audio/mpeg'}); }catch(e){ f=b; f.name=t('demoName'); }
    f.demo={hits:d.hits.map(function(h){ return {t:h[0], d:h[1], v:h[2]}; }), bpm:d.bpm, beats:d.beats};
    loadFile(f);
  }).catch(function(){ setMsg(t('demoFail')); });
});
function skipBy(d){ if(!S.duration) return; seekTo(heardPos(performance.now())+d); }
$('backBtn').addEventListener('click', function(){ skipBy(-5); });
$('fwdBtn').addEventListener('click', function(){ skipBy(5); });
// settings: sync and calibration, playing along with another app, tempo, about
function openSettings(){ updateInfo(); $('setSheet').hidden=false; }
function closeSettings(){ $('setSheet').hidden=true; }
$('setBtn').addEventListener('click', openSettings); $('setBtn2').addEventListener('click', openSettings);
$('setDone').addEventListener('click', closeSettings);
var seekEl=$('seek');
seekEl.addEventListener('input', function(){ S.seeking=true; $('tCur').textContent=fmt(seekEl.value/1000*S.duration); paintRange(seekEl); });
seekEl.addEventListener('change', function(){ S.seeking=false; seekTo(seekEl.value/1000*S.duration); });
var syncEl=$('sync');
function setSync(v){ v=Math.max(-200,Math.min(200,Math.round(+v))); S.syncMs=v; syncEl.value=v; $('syncVal').textContent=(v>0?'+':'')+v+' ms'; paintRange(syncEl, true);
  try{ localStorage.setItem('drumSync', String(v)); }catch(e){} }
syncEl.addEventListener('input', function(){ setSync(syncEl.value); });
$('syncReset').addEventListener('click', function(){ setSync(0); });
try{ var sv=localStorage.getItem('drumSync'); setSync(sv!==null ? +sv : 0); }catch(e){ setSync(0); }
function paintRange(el, centered){
  var p=(el.value-el.min)/(el.max-el.min)*100;
  if(centered){ el.style.setProperty('--a', Math.min(50,p)+'%'); el.style.setProperty('--b', Math.max(50,p)+'%'); }
  else el.style.setProperty('--p', p+'%');
}
function updateInfo(){
  var parts=[]; if(S.bpm) parts.push(t('tempo')+': \u2066'+Math.round(S.bpm)+'\u2069'); if(S.mode==='buffer' && S.hits.length) parts.push(t('hits')+': \u2066'+S.hits.length+'\u2069');
  if(S.mode==='live') parts.push(t('live'));
  $('info').textContent=parts.join(' · ');
}

// ---------------- tap calibration (finds the real headphone / Bluetooth delay) ----------------
var CAL=null;
$('calBtn').addEventListener('click', function(){ closeSettings(); startCal(); });
$('calCancel').addEventListener('click', function(e){ e.stopPropagation(); endCal(); });
function startCal(){
  var c=ensureCtx(); if(c.state!=='running') c.resume();
  if(S.playing) pause();
  var n=16, iv=0.5, t0=c.currentTime+1.0, clicks=[];
  for(var i=0;i<n;i++){
    var ct=t0+i*iv, o=c.createOscillator(), g=c.createGain();
    o.type='square'; o.frequency.value = i%4===0 ? 1760 : 1320;
    g.gain.setValueAtTime(0,ct); g.gain.linearRampToValueAtTime(0.35,ct+0.0015); g.gain.exponentialRampToValueAtTime(0.0008,ct+0.05);
    o.connect(g); g.connect(c.destination); o.start(ct); o.stop(ct+0.06); clicks.push(ct);
  }
  CAL={clicks:clicks, taps:[], end:t0+n*iv+0.5, n:n};
  $('cal').hidden=false; $('calCount').textContent='0 / '+n; $('calText').textContent=t('calTap');
}
$('cal').addEventListener('pointerdown', function(e){
  if(!CAL) return; e.preventDefault();
  var tp = (e.timeStamp>0 && e.timeStamp<1e11) ? e.timeStamp : performance.now();
  CAL.taps.push(tp); $('calCount').textContent=CAL.taps.length+' / '+CAL.n;
  var p=$('calPulse'); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on');
});
window.__calClicks=function(){ return CAL?CAL.clicks.slice():[]; };
function finishCal(){
  var errs=[];
  CAL.taps.forEach(function(tp){
    var hc=heardCtxAt(tp), best=null;
    CAL.clicks.forEach(function(ct,i){ if(i<3) return; var d=hc-ct; if(Math.abs(d)<0.25 && (best===null||Math.abs(d)<Math.abs(best))) best=d; });
    if(best!==null) errs.push(best*1000);
  });
  var txt;
  if(errs.length<6) txt=t('calFew');
  else {
    errs.sort(function(a,b){return a-b;});
    var med=errs[errs.length>>1], dev=errs.map(function(x){return Math.abs(x-med);}).sort(function(a,b){return a-b;})[errs.length>>1];
    if(dev>45) txt=t('calUneven');
    else { setSync(Math.round(med/5)*5); txt=t('calSet')+'\u2066'+(S.syncMs>0?'+':'')+S.syncMs+' ms\u2069'; }
  }
  endCal(); setMsg(txt);
}
function endCal(){ CAL=null; $('cal').hidden=true; }

// ---------------- live fallback (video whose audio can't be decoded) ----------------
function startLive(file){
  S.loading=false;
  var el=$('media'), c=ensureCtx();
  S.mode='live'; S.media=el; S.hits=[]; S.bpm=0; clearTimeline();
  el.src=URL.createObjectURL(file); el.load();
  try{
    if(!S.mediaNode){ S.mediaNode=c.createMediaElementSource(el); S.analyser=c.createAnalyser();
      S.analyser.fftSize=1024; S.analyser.smoothingTimeConstant=0; S.mediaNode.connect(S.analyser); S.analyser.connect(c.destination);
      S.fbuf=new Float32Array(S.analyser.frequencyBinCount); }
  }catch(e){}
  el.onloadedmetadata=function(){ S.duration=el.duration||0; overlay(false); enableControls(true); updateInfo();
    setMsg(t('liveMode')); };
  el.onended=function(){ S.playing=false; setPlayIcon(); };
  el.onerror=function(){ overlay(false); setMsg(t('unsupported')); if(window.reportProblem) reportProblem('media element', (el.error&&el.error.code)||'', true, t('unsupported')); };
  S.live={prev:[0,0,0], mean:[0.05,0.05,0.05], last:[-9,-9,-9]};
}
function clearLiveHits(){ S.hits=[]; buildTimeline(); }
function liveDetect(v){
  if(!S.analyser||!S.playing) return;
  var a=S.analyser, f=S.fbuf; a.getFloatFrequencyData(f);
  var binHz=S.ctx.sampleRate/a.fftSize, bands=[[30,130],[400,5000],[5000,12000]], L=S.live, out=[];
  for(var g=0;g<3;g++){ var s=0; for(var k=Math.ceil(bands[g][0]/binHz);k<=Math.floor(bands[g][1]/binHz)&&k<f.length;k++){ var m=Math.pow(10,f[k]/20); s+=m*m; }
    var lv=Math.log1p(2000*s), fl=Math.max(0,lv-L.prev[g]); L.prev[g]=lv;
    L.mean[g]=0.95*L.mean[g]+0.05*fl;
    if(fl>L.mean[g]*2.4+0.15 && v-L.last[g]>0.09){ L.last[g]=v; out.push({g:g,s:fl}); } }
  var added=false;
  out.forEach(function(o){ var d=o.g===0?0:(o.g===1?1:2); if(o.g===2 && out.some(function(x){return x.g===1;})) return;
    S.hits.push({t:v, d:d, v:Math.min(1,0.3+o.s/3)}); added=true; });
  if(added){ S.hits=S.hits.filter(function(h){return h.t>v-4;}); buildTimeline(); }
}

// ---------------- rendering ----------------
function ease(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }
function lerp(a,b,u){ return a.length===3 ? [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u, a[2]+(b[2]-a[2])*u] : [a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u]; }
function handPose(k, v, P){
  var arr=S.hands[k], H=P?{rest:P.rest(k)}:HANDS[k], hp=P?P.hit:hitPt, i=adv('h'+k, arr, v), prev=i>0?arr[i-1]:null, next=i<arr.length?arr[i]:null;
  var fromT = prev?prev.t:-99, prevPt = prev?hp(k,prev.d):H.rest;
  function base(t){ var dt=t-fromT; if(!prev||dt>=0.9) return H.rest; if(dt<0.5) return prevPt; return lerp(prevPt,H.rest,ease((dt-0.5)/0.4)); }
  var pos, h, hover=0.45;
  if(next){
    var ms=Math.max(fromT+0.03, next.t-0.25);
    pos = v<ms ? base(v) : lerp(base(ms), hp(k,next.d), ease((v-ms)/(next.t-ms)));
    var gap=next.t-fromT;
    if(gap<0.45){ var amp=Math.max(0.3,Math.min(1,gap/0.3)); h=amp*Math.sin(Math.PI*Math.max(0,Math.min(1,(v-fromT)/gap))); }
    else { var ws=next.t-0.3; if(v<ws) h=hover*Math.min(1,(v-fromT)/0.12);
      else { var u=(v-ws)/0.3; h = u<0.5 ? hover+(1-hover)*Math.sin(Math.PI*u) : Math.sin(Math.PI*u); } }
  } else { pos=base(v); h=hover*Math.min(1,(v-fromT)/0.12); }
  var lv = next ? (next.v||0.8) : 0.8;
  h *= 0.35+0.75*Math.min(1,lv);
  return {pos:pos, h:Math.max(0,Math.min(1.1,h)), age:prev?v-prev.t:99, vel:prev?prev.v:0, d:prev?prev.d:-1, nd:next?next.d:-1};
}
function stickPoly(b, tp, n, wb, wn, from, to, lo, hi){
  // outline of the tapered shaft between fractions from..to of its length, and between lo..hi across its
  // width (-1 = one edge, 1 = the other); full width when lo/hi are left out
  if(lo===undefined){ lo=-1; hi=1; }
  var st=[0,0.7,0.9,1], wd=[wb,wb*0.86,wn*1.15,wn];
  function W(f){ for(var i=1;i<st.length;i++) if(f<=st[i]){ var u=(f-st[i-1])/(st[i]-st[i-1]); return wd[i-1]+(wd[i]-wd[i-1])*u; } return wn; }
  var fs=[from]; st.forEach(function(f){ if(f>from&&f<to) fs.push(f); }); fs.push(to);
  function pt(f,s){ var w=W(f)/2*s; return (b[0]+(tp[0]-b[0])*f+n[0]*w).toFixed(1)+' '+(b[1]+(tp[1]-b[1])*f+n[1]*w).toFixed(1); }
  var P=fs.map(function(f){ return pt(f,hi); }).concat(fs.slice().reverse().map(function(f){ return pt(f,lo); }));
  return 'M'+P.join('L')+'Z';
}
function drawHand(k, pose){
  var g=$('hand'+k), sh=HANDS[k].sh, tip=pose.pos, h=pose.h, dx=tip[0]-sh[0], dy=tip[1]-sh[1], dist=Math.hypot(dx,dy)||1, ux=dx/dist, uy=dy/dist;
  if(!g.parts) g.parts={sh:g.querySelector('.shadow'), shaft:g.querySelector('.shaft'), grip:g.querySelector('.grip'), lit:g.querySelector('.lit'), bead:g.querySelector('.bead'), spark:g.querySelector('.spark')};
  var q=g.parts;
  // seen from above, a raised stick looks shorter, comes toward the camera (thicker) and its tip moves up the
  // screen away from its shadow; on the drum the tip sits exactly on the hit point
  var len=STICK*(1-0.3*h), zoom=1+0.45*h, lift=[-1.5*h, -9*h];
  var ptip=[tip[0]+lift[0], tip[1]+lift[1]], butt=[ptip[0]-ux*len, ptip[1]-uy*len], n=[-uy, ux];
  var wb=5.6*zoom, wn=2.6*zoom;
  q.shaft.setAttribute('d', stickPoly(butt, ptip, n, wb, wn, 0, 1));
  q.grip.setAttribute('d', stickPoly(butt, ptip, n, wb*0.98, wn, 0, 0.26));
  // light comes from the upper left: the lit strip sits on whichever edge faces it
  var side = (n[0]*-0.6 + n[1]*-0.8) > 0 ? 1 : -1;
  q.lit.setAttribute('d', stickPoly(butt, ptip, n, wb, wn, 0.03, 0.93, side>0?0.2:-0.8, side>0?0.8:-0.2));
  q.bead.setAttribute('cx', ptip[0]); q.bead.setAttribute('cy', ptip[1]);
  q.bead.setAttribute('rx', 3.0*zoom); q.bead.setAttribute('ry', 2.6*zoom);
  q.bead.setAttribute('transform', 'rotate('+(Math.atan2(uy,ux)*180/Math.PI)+' '+ptip[0]+' '+ptip[1]+')');
  // shadow: lands on the drum below the stick, drifts further and fades as the stick rises
  var so=[2+4*h, 4+11*h];
  q.sh.setAttribute('d', stickPoly([butt[0]+so[0]*0.6,butt[1]+so[1]*0.6], [tip[0]+so[0],tip[1]+so[1]], n, 6, 3.4, 0, 1));
  q.sh.setAttribute('opacity', (0.55-0.3*h).toFixed(2));
  // impact burst at the hit point, brief and scaled by how hard the hit was
  var a=pose.age;
  if(a>=0 && a<0.16){ var u=a/0.16, s=0.5+0.5*(pose.vel||0.7);
    q.spark.setAttribute('cx', tip[0]); q.spark.setAttribute('cy', tip[1]);
    q.spark.setAttribute('r', (5+9*u)*s); q.spark.setAttribute('opacity', ((1-u)*(1-u)*0.95).toFixed(2)); }
  else q.spark.setAttribute('opacity', 0);
}
function setLine(el,a,b){ el.setAttribute('x1',a[0]); el.setAttribute('y1',a[1]); el.setAttribute('x2',b[0]); el.setAttribute('y2',b[1]); }
function kickPress(v){
  var arr=S.kicks, i=adv('kick',arr,v), p=0;
  if(i<arr.length){ var dt=arr[i].t-v; if(dt<0.07) p=Math.max(p,1-dt/0.07); }
  if(i>0){ var da=v-arr[i-1].t; if(da<0.13) p=Math.max(p,1-da/0.13); }
  return ease(p);
}
function hatClosed(v){
  var arr=S.hats, i=adv('hat',arr,v), last=i>0?arr[i-1]:null, next=i<arr.length?arr[i]:null;
  var open = last && last.d===3, p=open?0:1;
  if(next){ var dt=next.t-v;
    if(open && next.d===2 && dt<0.06) p=1-dt/0.06;
    else if(!open && next.d===3 && dt<0.06) p=dt/0.06; }
  return p;
}
// a tapped hi-hat: open after a tap on its edge until the sound has rung out, closed by the foot or a closed hit
var HAT_TAP={open:false, t:0};
function hatTapOpen(){ if(!HAT_TAP.open) return 0; var a=performance.now()/1000-HAT_TAP.t; return a<1.6 ? Math.min(1,a/0.03) : Math.max(0,1-(a-1.6)/0.15); }
function showName(d){
  var s=$('drumName').firstChild;
  if(d<0){ s.className='empty'; s.textContent='—'; return; }
  s.textContent=typeof d==='string'?d:NAMES[d]; s.className=''; void s.offsetWidth; s.className='pop';
}
function about(g,s,dx,dy){ return 'translate('+(g.cx+(dx||0))+' '+(g.cy+(dy||0))+') scale('+s+') translate('+(-g.cx)+' '+(-g.cy)+')'; }
function render(v){
  var hatOpen=Math.max(1-hatClosed(v), hatTapOpen());
  ORDER.forEach(function(id){
    var g=GEOM[id], arr=S.byEl[id]||[], i=adv('e'+id,arr,v), last=i>0?arr[i-1]:null, age=last?v-last.t:99;
    var tapAge=g.tapT?performance.now()/1000-g.tapT:99;
    if(tapAge<age || !(age>=0)){ age=tapAge; last=tapAge<99?{v:g.tapV}:null; }
    var dur=g.cym?0.75:0.4, a=age/dur, tr='', s=last?last.v:0;
    var SC=g.sc||1;
    if(last && a<1 && age>=0){
      g.fl.setAttribute('opacity', (g.cym?0.75:0.65)*s*Math.exp(-age/(g.cym?0.2:0.08)));
      g.ring.setAttribute('rx', g.rx*SC*(1+0.5*a)); g.ring.setAttribute('ry', g.ry*SC*(1+0.5*a));
      g.ring.setAttribute('opacity', Math.max(0,s*(1-a)*0.85)); g.ring.setAttribute('stroke-width', 0.6+3*s*(1-a));
      if(g.cym){ var wob=0.06*s*Math.exp(-age*4.5);
        tr='rotate('+(wob*40*Math.sin(age*30))+' '+g.cx+' '+g.cy+') '+about(g,1+wob*0.5*Math.cos(age*36)); }
      else tr=about(g, SC*(1+0.035*s*Math.exp(-age/0.05)));
    } else { g.fl.setAttribute('opacity',0); g.ring.setAttribute('opacity',0); }
    if(id==='hh'){ tr=(hatOpen>0.01?'translate('+(-2*hatOpen)+' '+(-5*hatOpen)+') ':'')+tr; $('hhGap').setAttribute('opacity',0.55*hatOpen); }
    if(!tr && SC!==1) tr=about(g,SC);
    if(tr) g.cp.setAttribute('transform',tr); else g.cp.removeAttribute('transform');
  });
  // feet: right on the kick pedal, left on the hi-hat pedal (down = closed)
  var kp=kickPress(v), closed=1-hatOpen;
  $('footR').setAttribute('transform','translate('+KPEDAL.x+' '+(KPEDAL.y-3.5*kp)+') scale(1 '+(1-0.09*kp)+')');
  $('footL').setAttribute('transform','translate('+HPEDAL.x+' '+HPEDAL.y+') rotate('+HPEDAL.rot+') translate(0 '+(-3*closed)+') scale(1 '+(1-0.07*closed)+')');
  drawHand('L', handPose('L',v)); drawHand('R', handPose('R',v));
}
function nameTick(v){
  var gi=adv('all',S.hits,v)-1;
  if(gi!==S.lastHitIdx){ S.lastHitIdx=gi; if(gi>=0 && v-S.hits[gi].t<1.0){
      var t=S.hits[gi].t, best=S.hits[gi];
      for(var j=gi;j>=0&&t-S.hits[j].t<0.03;j--) if(S.hits[j].d!==2 && (best.d===2||best.d===0)) best=S.hits[j];
      showName(best.d); } }
}
function loop(ts){
  requestAnimationFrame(loop);
  if(S.lastTs){ var d=ts-S.lastTs; if(d>4&&d<50) S.frameMs+=0.1*(d-S.frameMs); } S.lastTs=ts;
  updateClock();
  if(CAL && S.ctx && S.ctx.currentTime>CAL.end) finishCal();
  // what we draw now appears on screen about one frame later, so draw for that moment
  var shown=performance.now()+S.frameMs, pos=heardPos(shown), v;
  if(S.mode==='live'){ v=pos; liveDetect(v); }
  else v=pos - S.syncMs/1000*(S.playRate||1);
  if(S.lastV!=null && v<S.lastV-0.15) resetPointers(); S.lastV=v;
  if(!S.seeking && S.duration){ seekEl.value=Math.round(pos/S.duration*1000); paintRange(seekEl); $('tCur').textContent=fmt(pos); }
  $('tDur').textContent=fmt(S.duration);
  if(window.K3 && K3.on) K3.render(v); else render(v);
  nameTick(v);
}

// technical details for diagnosing sync on a real phone: tap the word "סנכרון"
$('syncTitle').addEventListener('click', function(){ $('diag').hidden=!$('diag').hidden; });
setInterval(function(){
  if($('diag').hidden) return;
  var d=S.diag||{}, c=S.ctx, f=function(x){ return (x===undefined||x===null)?'n/a':(Math.round(x*1000))+'ms'; };
  var ua=navigator.userAgent.match(/OS (\d+_\d+)|Version\/([\d.]+)/g)||[];
  $('diag').textContent='outputLatency '+f(d.ol)+'  baseLatency '+f(d.bl)+'\n'+
    'timestamp vs simple '+(d.ts!==undefined?Math.round((d.ts-d.simple)*1000)+'ms':'n/a')+'  getOutputTimestamp '+(c&&c.getOutputTimestamp?'yes':'no')+'\n'+
    'rate '+(d.sr||'-')+'  state '+(c?c.state:'-')+'  frame '+S.frameMs.toFixed(1)+'ms  sync '+S.syncMs+'ms\n'+
    'separation '+(S.sepOk?'yes':'no')+'  hits '+S.hits.length+'  '+ua.join(' ');
}, 400);
// ---------------- drum pads: tap a drum on the picture to play it ----------------
var PADS=null;
function noiseBuf(oac,len){ var b=oac.createBuffer(1,len,oac.sampleRate), d=b.getChannelData(0); for(var i=0;i<len;i++) d[i]=Math.random()*2-1; return b; }
function renderPad(kind){
  var SRp=44100, dur={kick:0.6,snare:0.45,hh:0.12,hho:1.3,hhp:0.12,t1:0.8,t2:0.9,ft:1.1,ride:2.2,c1:2.8,c2:2.8}[kind], OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  var o=new OAC(1,Math.ceil(SRp*dur),SRp), out=o.createGain(); out.connect(o.destination);
  function tone(f0,f1,tc,decay,gain){ var os=o.createOscillator(), g=o.createGain(); os.frequency.setValueAtTime(f0,0); os.frequency.exponentialRampToValueAtTime(f1,tc);
    g.gain.setValueAtTime(0,0); g.gain.linearRampToValueAtTime(gain,0.002); g.gain.exponentialRampToValueAtTime(0.0005,decay); os.connect(g); g.connect(out); os.start(0); os.stop(dur); }
  function hiss(type,freq,q,decay,gain){ var n=o.createBufferSource(); n.buffer=noiseBuf(o,Math.ceil(SRp*dur)); var f=o.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
    var g=o.createGain(); g.gain.setValueAtTime(0,0); g.gain.linearRampToValueAtTime(gain,0.001); g.gain.exponentialRampToValueAtTime(0.0005,decay); n.connect(f); f.connect(g); g.connect(out); n.start(0); }
  function metal(base,decay,gain){ [1,1.48,1.93,2.57,3.21,4.13].forEach(function(r){ var os=o.createOscillator(); os.type='square'; os.frequency.value=base*r;
    var f=o.createBiquadFilter(); f.type='highpass'; f.frequency.value=6000; var g=o.createGain(); g.gain.setValueAtTime(gain,0); g.gain.exponentialRampToValueAtTime(0.0005,decay);
    os.connect(f); f.connect(g); g.connect(out); os.start(0); os.stop(dur); }); }
  if(kind==='kick'){ tone(140,45,0.08,0.45,1.0); hiss('lowpass',3000,0.7,0.01,0.25); }
  else if(kind==='snare'){ tone(220,180,0.05,0.15,0.45); hiss('highpass',1500,0.7,0.22,0.6); }
  else if(kind==='hh'){ metal(330,0.07,0.08); hiss('highpass',7000,0.8,0.06,0.35); }
  else if(kind==='hho'){ metal(330,1.1,0.06); hiss('highpass',6500,0.8,1.0,0.3); }
  else if(kind==='hhp'){ metal(330,0.05,0.05); hiss('highpass',5500,0.8,0.05,0.25); }
  else if(kind==='t1'){ tone(260,200,0.1,0.55,0.8); hiss('bandpass',2500,1,0.02,0.15); }
  else if(kind==='t2'){ tone(190,145,0.1,0.65,0.8); hiss('bandpass',2200,1,0.02,0.15); }
  else if(kind==='ft'){ tone(120,90,0.12,0.9,0.9); hiss('bandpass',1800,1,0.02,0.15); }
  else if(kind==='ride'){ metal(420,1.8,0.05); hiss('highpass',8000,0.8,1.6,0.08); tone(1800,1750,0.5,1.2,0.04); }
  else { metal(300,2.5,0.07); hiss('highpass',4500,0.6,2.4,0.3); }
  return o.startRendering ? new Promise(function(res){ o.oncomplete=function(e){ res(e.renderedBuffer); }; var pr=o.startRendering(); if(pr&&pr.then) pr.then(res); }) : Promise.resolve(null);
}
// Real drum recordings (Sonic Pi samples, CC0 public domain) — fetched early so the first tap is ready.
// If a file can't be loaded, that drum falls back to the synthesized sound above.
var PAD_KEYS=['kick','snare','hh','hho','hhp','t1','t2','ft','ride','c1','c2'];   // hho = open hi-hat, hhp = hi-hat pedal
var PAD_RAW={}; PAD_KEYS.forEach(function(k){ PAD_RAW[k]=fetch('sounds/'+k+'.wav').then(function(r){ return r.ok?r.arrayBuffer():null; }).catch(function(){ return null; }); });
// how each drum sits in the mix: level, stereo position from the drummer's seat, pitch
var PAD_MIX={kick:{g:1.0,p:0}, snare:{g:0.8,p:-0.12}, hh:{g:0.45,p:-0.45}, hho:{g:0.42,p:-0.45}, hhp:{g:0.5,p:-0.4}, t1:{g:0.75,p:-0.15}, t2:{g:0.75,p:0.12},
  ft:{g:0.85,p:0.4}, ride:{g:0.5,p:0.5,r:0.82}, c1:{g:0.55,p:-0.55}, c2:{g:0.5,p:0.6}};
function loadPads(){
  if(PADS) return PADS;
  var bufs={}; ensureCtx();
  PADS=Promise.all(PAD_KEYS.map(function(k){
    return PAD_RAW[k].then(function(ab){ return ab ? decode(ab.slice(0)) : null; }).catch(function(){ return null; })
      .then(function(b){ return b || renderPad(k); }).then(function(b){ bufs[k]=b; });
  })).then(function(){ return bufs; });
  return PADS;
}
// small room + gentle bus compression, the way a recorded kit is mixed
function roomIR(c){
  var len=Math.floor(c.sampleRate*0.6), b=c.createBuffer(2,len,c.sampleRate);
  for(var ch=0;ch<2;ch++){ var d=b.getChannelData(ch); for(var i=0;i<len;i++){ var t=i/c.sampleRate; d[i]=t<0.006?0:(Math.random()*2-1)*Math.exp(-t/0.12)*0.5; } }
  return b;
}
function padBus(){
  if(S.padBus) return S.padBus;
  var c=S.ctx, input=c.createGain(), dry=c.createGain(), wet=c.createGain(), comp=c.createDynamicsCompressor();
  comp.threshold.value=-12; comp.knee.value=10; comp.ratio.value=3; comp.attack.value=0.003; comp.release.value=0.12;
  dry.gain.value=1; wet.gain.value=0.16;
  input.connect(dry); dry.connect(comp);
  try{ var conv=c.createConvolver(); conv.buffer=roomIR(c); input.connect(conv); conv.connect(wet); wet.connect(comp); }catch(e){}
  comp.connect(c.destination); S.padBus=input; return input;
}
var PAD_D={kick:0,snare:1,hh:2,t1:4,t2:5,ft:6,ride:7,c1:8,c2:9};
function padAt(clientX, clientY){
  var svg=$('kit'), pt=svg.createSVGPoint(); pt.x=clientX; pt.y=clientY; var p=pt.matrixTransform(svg.getScreenCTM().inverse());
  var best=null, bd=1.15;
  ORDER.slice().reverse().forEach(function(id){ var g=GEOM[id], sc=g.sc||1, d=Math.hypot((p.x-g.cx)/(g.rx*sc),(p.y-g.cy)/(g.ry*sc)); if(d<bd){ bd=d; best=id; } });
  return best;
}
function hitPad(id){
  if(id==='hh'){ playHat('closed'); return; }
  var c=ensureCtx();
  var g=GEOM[id]; g.tapT=performance.now()/1000; g.tapV=0.9; showName(PAD_D[id]);
  if(c.state!=='running'){ try{ c.resume(); }catch(e){} }
  loadPads().then(function(b){ padSound(c, b, id); });
}
function padSound(c, b, key){
  var buf=b[key]; if(!buf) return null; if(c.state!=='running' && c.state!=='suspended') return null;
  var m=PAD_MIX[key]||{g:0.8,p:0}, src=c.createBufferSource(), gn=c.createGain(), out=gn;
  src.buffer=buf; src.playbackRate.value=(m.r||1)*(1+(Math.random()-0.5)*0.015);   // tiny variation so repeats don't sound like a machine gun
  gn.gain.value=m.g*(0.9+Math.random()*0.1);
  src.connect(gn);
  if(c.createStereoPanner){ var pn=c.createStereoPanner(); pn.pan.value=m.p; gn.connect(pn); out=pn; }
  out.connect(padBus()); src.start(0);
  return {src:src, gn:gn};
}
// The hi-hat: closed (center), open (edge: rings for almost two seconds), or the foot closing it (pedal).
// Like a real one, closing it - with the foot or a closed hit - cuts off the ringing open sound.
function playHat(kind){
  var c=ensureCtx(), g=GEOM.hh, now=performance.now()/1000;
  g.tapT=now; g.tapV= kind==='pedal' ? 0.35 : 0.9;
  HAT_TAP.open = kind==='open'; HAT_TAP.t=now;
  showName(kind==='pedal' ? t('hhPedal') : kind==='open' ? 3 : 2);
  if(c.state!=='running'){ try{ c.resume(); }catch(e){} }
  loadPads().then(function(b){
    if(kind!=='open') chokeHat(c);
    var s=padSound(c, b, kind==='open'?'hho':kind==='pedal'?'hhp':'hh');
    if(kind==='open' && s) S.hhRing=s;
  });
}
function chokeHat(c){
  var r=S.hhRing; if(!r) return; S.hhRing=null;
  var t0=c.currentTime; try{ r.gn.gain.cancelScheduledValues(t0); r.gn.gain.setValueAtTime(r.gn.gain.value||0.4,t0); r.gn.gain.exponentialRampToValueAtTime(0.001,t0+0.05); r.src.stop(t0+0.07); }catch(e){}
}
function hatZone(r){ return r>=0.6 ? 'open' : 'closed'; }   // the outer part of the hi-hat plays it open
function kitHatZone(x,y){
  var svg=$('kit'), pt=svg.createSVGPoint(); pt.x=x; pt.y=y; var p=pt.matrixTransform(svg.getScreenCTM().inverse()), g=GEOM.hh;
  return hatZone(Math.hypot((p.x-g.cx)/g.rx, (p.y-g.cy)/g.ry));
}
document.addEventListener('touchend', function(){ loadPads(); }, {once:true, passive:true});
$('kit').addEventListener('pointerdown', function(e){
  var editing=!$('editSheet').hidden && ED.sel;
  if(!editing && e.target.closest && e.target.closest('#footL')){ e.preventDefault(); playHat('pedal'); return; }
  var id=padAt(e.clientX,e.clientY); if(!id) return; e.preventDefault();
  if(id==='hh'){ var hz=kitHatZone(e.clientX,e.clientY); if(editing) toggleDrum(hz==='open'?3:2); else playHat(hz); return; }
  if(editing){ toggleDrum(norm(PAD_D[id])); return; }
  if(id==='snare'){ var z=kitSnareZone(e.clientX,e.clientY); playSnare(z.art, z.vel); armLongPress(e); return; }
  hitPad(id);
});

// ---------------- snare sounds: every way a drummer plays it ----------------
// Recorded 14x8" aluminum snare from Karoryfer's Frankensnare (public domain / CC0): center hits in 6
// loudness layers, rimshots in 3 and cross-sticks in 3, each with 2-3 takes so fast notes never repeat the
// same recording. All of it sits in one file; SNK_IDX gives each take's start and length (in samples).
var SNK_IDX = {"center":[{"pk":0.099,"s":[[0,37485],[38367,37485],[76734,37485]]},{"pk":0.116,"s":[[115101,37485],[153468,37485],[191835,37485]]},{"pk":0.17,"s":[[230202,37485],[268569,37485],[306936,37485]]},{"pk":0.303,"s":[[345303,37485],[383670,37485],[422037,37485]]},{"pk":0.4,"s":[[460404,37485],[498771,37485],[537138,37485]]},{"pk":0.719,"s":[[575505,37485],[613872,37485],[652239,37485]]}],"rim":[{"pk":0.491,"s":[[690606,41895],[733383,41895],[776160,41895]]},{"pk":0.71,"s":[[818937,41895],[861714,41895],[904491,41895]]},{"pk":0.95,"s":[[947268,41895],[990045,41895],[1032822,41895]]}],"side":[{"pk":0.047,"s":[[1075599,19845],[1096326,19845]]},{"pk":0.217,"s":[[1117053,19845],[1137780,19845]]},{"pk":0.442,"s":[[1158507,19845],[1179234,19845]]}]};
var SNK=null, SNK_LAST={};
function loadSnareKit(){
  if(SNK) return SNK; ensureCtx();
  SNK=fetch('sounds/snare-kit.wav').then(function(r){ return r.ok?r.arrayBuffer():null; })
    .then(function(ab){ return ab?decode(ab):null; }).catch(function(){ return null; });
  return SNK;
}
document.addEventListener('touchend', function(){ loadSnareKit(); }, {once:true, passive:true});
var ART_NAME={shot:'artShot', center:'artCenter', edge:'artEdge', ghost:'artGhost', rim:'artRim', side:'artSide', roll:'artRoll', buzz:'artBuzz'};
// art: center | edge | rim | side.  vel: 0..1.  when: audio-clock time (for rolls scheduled ahead), or now.
function playSnare(art, vel, when, quiet){
  var c=ensureCtx(); vel=Math.max(0.03, Math.min(1, vel));
  if(!quiet){ var g=GEOM.snare; g.tapT=performance.now()/1000; g.tapV=0.35+0.65*vel; showName(1); }
  if(c.state!=='running'){ try{ c.resume(); }catch(e){} }
  loadSnareKit().then(function(buf){
    if(!buf){ if(!quiet) hitPad('snare'); return; }
    if(c.state!=='running' && c.state!=='suspended') return;
    if(art==='shot'){ playStickShot(c, buf, vel, when); return; }
    var set=SNK_IDX[art==='edge'?'center':art], n=set.length;
    // softer hits come from softer recordings (they sound different, not just quieter)
    var li=Math.round(vel*(n-1) + (Math.random()-0.5)*0.5); li=Math.max(0,Math.min(n-1,li));
    var lay=set[li], key=art+li, k=Math.floor(Math.random()*lay.s.length);
    if(lay.s.length>1 && k===SNK_LAST[key]) k=(k+1)%lay.s.length; SNK_LAST[key]=k;
    var top=set[n-1].pk, want=top*(0.06+0.94*Math.pow(vel,1.6)), gain=Math.max(0.3,Math.min(3,want/lay.pk));
    var src=c.createBufferSource(), gn=c.createGain(), out=gn, sr=buf.sampleRate, seg=lay.s[k];
    src.buffer=buf; src.playbackRate.value=1+(Math.random()-0.5)*0.012;
    gn.gain.value=gain*(art==='edge'?0.8:1)*0.95;
    src.connect(gn);
    if(art==='edge'){   // near the edge: less body, more ring
      var hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=260;
      var pk=c.createBiquadFilter(); pk.type='peaking'; pk.frequency.value=1500; pk.Q.value=1.2; pk.gain.value=5;
      gn.disconnect(); src.disconnect(); src.connect(hp); hp.connect(pk); pk.connect(gn);
    }
    if(c.createStereoPanner){ var pn=c.createStereoPanner(); pn.pan.value=-0.12; gn.connect(pn); out=pn; }
    out.connect(padBus());
    var at=Math.max(c.currentTime, when||0);
    src.start(at, seg[0]/sr, seg[1]/sr);
  });
}

// the snare in the kit picture has the same zones as the big snare (like GarageBand): center, edge, rim, cross-stick
function kitSnareZone(x,y){
  var svg=$('kit'), pt=svg.createSVGPoint(); pt.x=x; pt.y=y; var p=pt.matrixTransform(svg.getScreenCTM().inverse()), g=GEOM.snare;
  var dx=(p.x-g.cx)/(g.rx*g.sc), dy=(p.y-g.cy)/(g.ry*g.sc), r=Math.hypot(dx,dy), ang=Math.atan2(dy,dx)*180/Math.PI;
  if(r>=0.9) return (ang>45&&ang<135) ? {art:'side',vel:0.75} : {art:'rim',vel:0.8};
  if(r<0.55) return {art:'center', vel:0.92-0.25*r/0.55};
  return {art:'edge', vel:0.6-0.45*(r-0.55)/0.35};
}
// Stick shot: one stick lies on the head and the other strikes it. Wood on wood (a short bright crack,
// made here), the loose stick slapping the head (a cross-stick take) and the wires answering softly
// (a quiet center take), all at the same moment.
var SHOT_CLICK=null;
function shotClick(c){
  if(SHOT_CLICK) return SHOT_CLICK;
  var sr=c.sampleRate, n=Math.floor(sr*0.08), b=c.createBuffer(1,n,sr), d=b.getChannelData(0), lp=0;
  for(var i=0;i<n;i++){ var t=i/sr, w=Math.random()*2-1;
    lp+=0.55*(w-lp); var hiN=w-lp;
    d[i]=0.9*hiN*Math.exp(-t/0.004) + 0.75*Math.sin(2*Math.PI*1850*t)*Math.exp(-t/0.011)
        + 0.45*Math.sin(2*Math.PI*3150*t+1)*Math.exp(-t/0.007) + 0.35*Math.sin(2*Math.PI*820*t)*Math.exp(-t/0.02);
    if(t<0.0004) d[i]*=t/0.0004; }
  SHOT_CLICK=b; return b;
}
function playSeg(c, buf, seg, gain, at){
  var src=c.createBufferSource(), gn=c.createGain(), out=gn; src.buffer=buf; src.playbackRate.value=1+(Math.random()-0.5)*0.012;
  gn.gain.value=gain; src.connect(gn);
  if(c.createStereoPanner){ var pn=c.createStereoPanner(); pn.pan.value=-0.12; gn.connect(pn); out=pn; }
  out.connect(padBus());
  if(seg) src.start(at, seg[0]/buf.sampleRate, seg[1]/buf.sampleRate); else src.start(at);
}
function playStickShot(c, buf, vel, when){
  var at=Math.max(c.currentTime, when||0), side=SNK_IDX.side, cen=SNK_IDX.center;
  var sl=side[Math.min(side.length-1, Math.round(vel*(side.length-1)))], sseg=sl.s[Math.floor(Math.random()*sl.s.length)];
  var cl=cen[1], cseg=cl.s[Math.floor(Math.random()*cl.s.length)];
  playSeg(c, shotClick(c), null, 0.55*vel+0.15, at);
  playSeg(c, buf, sseg, Math.min(2.5, 0.42/sl.pk)*(0.4+0.6*vel), at+0.0015);
  playSeg(c, buf, cseg, 0.55*(0.4+0.6*vel), at+0.003);
}
// long-press on the snare in the kit picture opens the big snare
var LP=null;
function armLongPress(e){
  var x=e.clientX, y=e.clientY, id=e.pointerId;
  function cancel(){ clearTimeout(LP); LP=null; window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up); window.removeEventListener('pointermove',mv); }
  function up(ev){ if(ev.pointerId===id) cancel(); }
  function mv(ev){ if(ev.pointerId===id && Math.hypot(ev.clientX-x, ev.clientY-y)>12) cancel(); }
  clearTimeout(LP); LP=setTimeout(function(){ cancel(); openBigSnare(); }, 550);
  window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up); window.addEventListener('pointermove',mv);
}

// ---- the big snare screen ----
// Zones by distance from the center (1 = edge of the head): under 0.6 a center hit that gets softer
// outward, 0.6-0.97 an edge hit fading to a ghost note, 0.97-1.16 the rim: rimshot, except the part
// nearest the player (bottom), which is a cross-stick. One finger held = buzz roll; two = open roll.
var BS={ptrs:{}, roll:null, buzz:null};
function buildBigSnare(){
  var svg=$('bsSvg'); if(svg.firstChild) return;
  var h=['<defs>',
    '<radialGradient id="bsHead" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#f7f6f2"/><stop offset=".7" stop-color="#e6e3dc"/><stop offset="1" stop-color="#c9c5bc"/></radialGradient>',
    '<linearGradient id="bsRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".3" stop-color="#9aa1ad"/><stop offset=".55" stop-color="#eef0f3"/><stop offset=".8" stop-color="#6b727e"/><stop offset="1" stop-color="#d9dce1"/></linearGradient>',
    '<radialGradient id="bsFlash"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>',
    '<filter id="bsTex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>',
    '</defs>',
    '<circle r="118" fill="#050608"/>'];
  for(var i=0;i<10;i++){ var a=i*Math.PI/5, x=Math.cos(a)*111, y=Math.sin(a)*111;   // tension lugs
    h.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+(a*180/Math.PI+90).toFixed(1)+')"><rect x="-4" y="-7" width="8" height="12" rx="2.5" fill="url(#bsRim)" stroke="#2a2e35" stroke-width=".6"/></g>'); }
  h.push('<circle id="bsRimC" r="103" fill="none" stroke="url(#bsRim)" stroke-width="9"/>',
    '<circle id="bsRimHi" r="103" fill="none" stroke="#ffe7a3" stroke-width="10" opacity="0"/>',
    '<path id="bsSideHi" d="'+arcPath(103,50,130)+'" fill="none" stroke="#ffcf6b" stroke-width="10" opacity="0" stroke-linecap="round"/>',
    '<circle r="98" fill="url(#bsHead)"/>','<circle r="98" fill="#fff" filter="url(#bsTex)"/>',
    '<circle r="32" fill="#d9d5cc" opacity=".45"/>',
    '<circle r="59" fill="none" stroke="#8a8f9a" stroke-width=".7" stroke-dasharray="3 4" opacity=".7"/>',
    '<path d="'+arcPath(114,58,122)+'" fill="none" stroke="#f5a524" stroke-width="2" stroke-dasharray="2 3" opacity=".8"/>',
    '<text y="-74" text-anchor="middle" font-size="9" fill="#6b707b" class="bsZ" data-z="artEdge"></text>',
    '<text y="4" text-anchor="middle" font-size="10" fill="#6b707b" class="bsZ" data-z="artCenter"></text>',
    '<text y="-108" text-anchor="middle" font-size="8.5" fill="#cfd3da" class="bsZ" data-z="artRim"></text>',
    '<text y="116" text-anchor="middle" font-size="8.5" fill="#f5c46b" class="bsZ" data-z="artSide"></text>',
    '<g id="bsStick" transform="rotate(-18) translate(-6 52)">'+
      '<rect x="-78" y="2" width="150" height="9" rx="4.5" fill="#000" opacity=".25"/>'+
      '<path d="M-80 -3.6 L52 -3.2 L68 -1.6 Q76 -2.4 77 0 Q76 2.4 68 1.6 L52 3.2 L-80 3.6 Q-83 0 -80 -3.6Z" fill="#c8945a" stroke="#6e4823" stroke-width=".7"/>'+
      '<path d="M-78 -2.6 L52 -2.3 L66 -1.1" fill="none" stroke="#f7e0b4" stroke-width="1.3" opacity=".85"/>'+
      '<rect x="-80" y="-3.6" width="38" height="7.2" rx="3" fill="#8a5a2e" opacity=".45"/>'+
      '<ellipse cx="74" cy="0" rx="4.6" ry="3.6" fill="#ecd3a6" stroke="#7a5228" stroke-width=".5"/></g>',
    '<text y="72" text-anchor="middle" font-size="8.5" fill="#8a6a43" class="bsZ" data-z="artShot" transform="rotate(-18) translate(-6 0)"></text>',
    '<circle id="bsFl" r="98" fill="url(#bsFlash)" opacity="0" style="mix-blend-mode:screen"/>',
    '<g id="bsRip"></g>');
  svg.innerHTML=h.join(''); bsLabels();
}
function bsLabels(){ Array.prototype.forEach.call(document.querySelectorAll('#bsSvg .bsZ'), function(el){ el.textContent=t(el.getAttribute('data-z')); }); }
function arcPath(r,a0,a1){ // angles in degrees, 0 = right, 90 = bottom (screen y goes down)
  var p=function(a){ a*=Math.PI/180; return (Math.cos(a)*r).toFixed(1)+' '+(Math.sin(a)*r).toFixed(1); };
  return 'M'+p(a0)+' A'+r+' '+r+' 0 0 1 '+p(a1);
}
function bsPoint(e){ var svg=$('bsSvg'), pt=svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
function bsZone(p){
  // on the stick lying on the head? (in its own frame it runs along x from -80 to 77: rotate(-18) translate(-6 52))
  var a=18*Math.PI/180, qx=Math.cos(a)*p.x-Math.sin(a)*p.y+6, qy=Math.sin(a)*p.x+Math.cos(a)*p.y-52;
  if(qx>-82 && qx<80 && Math.abs(qy)<10) return {art:'shot', vel:0.85, r:0};
  var r=Math.hypot(p.x,p.y)/98, ang=Math.atan2(p.y,p.x)*180/Math.PI;
  if(r>1.18) return null;
  if(r>=0.97) return (ang>50&&ang<130) ? {art:'side', vel:0.75, r:r} : {art:'rim', vel:0.8, r:r};
  if(r<0.6) return {art:'center', vel:1-0.35*(r/0.6), r:r};
  var u=(r-0.6)/0.37; return {art:'edge', vel:0.62-0.5*u, r:r};
}
function bsShow(z, p, big){
  var name = z.art==='edge' && z.vel<0.3 ? 'artGhost' : ART_NAME[z.art];
  if(BS.roll) name='artRoll'; else if(BS.buzz) name='artBuzz';
  $('bsArt').textContent=t(name);
  var fl=$('bsFl'); fl.style.transition='none'; fl.setAttribute('opacity', (z.art==='center'||z.art==='edge')?(0.25+0.6*z.vel)*(big?1:0.5):0);
  var rim=z.art==='rim'?$('bsRimHi'):z.art==='side'?$('bsSideHi'):null;
  [$('bsRimHi'),$('bsSideHi')].forEach(function(el){ el.style.transition='none'; el.setAttribute('opacity', el===rim?0.9:0); });
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ [fl,$('bsRimHi'),$('bsSideHi')].forEach(function(el){ el.style.transition='opacity .35s ease-out'; el.setAttribute('opacity',0); }); }); });
  if(p){ var g=$('bsRip'), c=document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx',p.x); c.setAttribute('cy',p.y); c.setAttribute('r',4); c.setAttribute('fill','none');
    c.setAttribute('stroke', z.art==='side'||z.art==='rim'||z.art==='shot' ? '#ffcf6b' : '#ffffff');
    if(z.art==='shot'){ var st=$('bsStick'); st.style.transition='none'; st.style.opacity='.75'; requestAnimationFrame(function(){ requestAnimationFrame(function(){ st.style.transition='opacity .2s ease-out'; st.style.opacity=''; }); }); } c.setAttribute('stroke-width',2.5);
    c.style.transition='r .4s ease-out, opacity .4s ease-out'; c.style.opacity=0.9; g.appendChild(c);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.setAttribute('r', 10+22*z.vel); c.style.opacity=0; }); });
    setTimeout(function(){ c.remove(); }, 450); }
}
function openBigSnare(){
  buildBigSnare(); bsLabels(); $('bigSnare').hidden=false; $('bsArt').innerHTML='&nbsp;'; loadSnareKit();
  if(navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
}
function closeBigSnare(){ bsStopAll(); BS.ptrs={}; $('bigSnare').hidden=true; }
function bsStopAll(){ if(BS.roll){ clearInterval(BS.roll.timer); BS.roll=null; } if(BS.buzz){ clearInterval(BS.buzz.timer); BS.buzz=null; } clearTimeout(BS.holdT); }
// rolls are scheduled a little ahead on the audio clock, so they stay even even if the screen stutters
function bsStartRoll(){
  if(BS.buzz){ clearInterval(BS.buzz.timer); BS.buzz=null; }
  if(BS.roll) return;
  var c=ensureCtx(), R={next:c.currentTime+0.02, hand:0};
  R.timer=setInterval(function(){
    var ids=Object.keys(BS.ptrs); if(ids.length<2){ clearInterval(R.timer); BS.roll=null; return; }
    var a=BS.ptrs[ids[0]], b=BS.ptrs[ids[1]], my=(a.p.y+b.p.y)/2, z=bsZone({x:(a.p.x+b.p.x)/2, y:my})||{art:'center',vel:0.6};
    var rate=8+20*Math.max(0,Math.min(1,(90-my)/180));               // higher on screen = faster (8-28 strokes a second)
    var art=(z.art==='rim'||z.art==='side'||z.art==='shot')?'center':z.art; if(z.art==='shot') z.vel=0.6;
    while(R.next < c.currentTime+0.1){
      var acc = R.hand===0 ? 1 : 0.88;                                 // the two hands are never exactly equal
      playSnare(art, z.vel*acc*(0.9+Math.random()*0.1), R.next, true);
      R.next += (1/rate)*(1+(Math.random()-0.5)*0.06); R.hand^=1;
    }
    GEOM.snare.tapT=performance.now()/1000; GEOM.snare.tapV=0.4+0.5*z.vel;
    $('bsFl').style.transition='none'; $('bsFl').setAttribute('opacity', 0.25+0.35*z.vel*(0.6+0.4*Math.random()));
  }, 25);
  BS.roll=R; $('bsArt').textContent=t('artRoll');
}
function bsStartBuzz(id){
  if(BS.roll||BS.buzz) return;
  var c=ensureCtx(), B={next:c.currentTime+0.01, id:id, t0:c.currentTime};
  B.timer=setInterval(function(){
    var P=BS.ptrs[B.id]; if(!P){ clearInterval(B.timer); BS.buzz=null; return; }
    var z=bsZone(P.p)||{art:'center',vel:0.6}; if(z.art==='shot') z={art:'center',vel:0.6}; var art=(z.art==='rim'||z.art==='side')?'center':z.art;
    while(B.next < c.currentTime+0.08){
      // a press roll is many tiny bounces: soft, quick and uneven
      var v=z.vel*(0.32+0.18*Math.random());
      playSnare(art, v, B.next, true);
      B.next += 1/34*(0.8+Math.random()*0.4);
    }
    $('bsFl').style.transition='none'; $('bsFl').setAttribute('opacity', 0.15+0.2*Math.random());
  }, 25);
  BS.buzz=B; $('bsArt').textContent=t('artBuzz');
}
(function(){
  var svg=$('bsSvg');
  svg.addEventListener('pointerdown', function(e){
    e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); }catch(er){}
    var p=bsPoint(e), z=bsZone(p); if(!z) return;
    BS.ptrs[e.pointerId]={p:p, p0:p, t:performance.now()};
    playSnare(z.art, z.vel*(0.95+Math.random()*0.05)); bsShow(z, p, true);
    var n=Object.keys(BS.ptrs).length;
    clearTimeout(BS.holdT);
    if(n>=2){ bsStartRoll(); return; }
    if(z.art==='center'||z.art==='edge'){ var id=e.pointerId; BS.holdT=setTimeout(function(){ if(BS.ptrs[id] && Object.keys(BS.ptrs).length===1) bsStartBuzz(id); }, 300); }
  });
  svg.addEventListener('pointermove', function(e){
    var P=BS.ptrs[e.pointerId]; if(!P) return; P.p=bsPoint(e);
    if(!BS.buzz && !BS.roll && Math.hypot(P.p.x-P.p0.x,P.p.y-P.p0.y)>8) clearTimeout(BS.holdT);
  });
  function up(e){ delete BS.ptrs[e.pointerId]; var n=Object.keys(BS.ptrs).length;
    if(n<2 && BS.roll){ clearInterval(BS.roll.timer); BS.roll=null; }
    if(BS.buzz && BS.buzz.id===e.pointerId){ clearInterval(BS.buzz.timer); BS.buzz=null; }
    if(!n) clearTimeout(BS.holdT); }
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  $('bsClose').addEventListener('click', closeBigSnare);
  $('bigSnareBtn').addEventListener('click', function(e){ e.stopPropagation(); openBigSnare(); });
  $('bigSnareBtn').addEventListener('pointerdown', function(e){ e.stopPropagation(); });
})();
// ---------------- correcting hits ----------------
// Corrections are saved per song on this phone and re-applied when the song is opened again.
// "Send corrections" shares a small file: times, drum labels and each hit's 46-number fingerprint — no audio.
var ED={sel:null, center:0};
var ED_NAMES=t('edNames');
var ED_SHORT=t('edShort');
S.corr=[];
function corrKey(){ return 'drumcorr:'+(S.songKey||''); }
function saveCorrections(){ try{ localStorage.setItem(corrKey(), JSON.stringify(S.corr)); }catch(e){} $('edCount').textContent=S.corr.length; }
function loadCorrections(){
  S.corr=[]; try{ S.corr=JSON.parse(localStorage.getItem(corrKey())||'[]'); }catch(e){}
  S.corr.forEach(function(c){ replaceAt(c.t, c.after); });
  $('edCount').textContent=S.corr.length;
}
function norm(d){ return d===9?8:d; }
// the 46 numbers of the drum-track attack nearest to time t (within 40 ms), or null
function eventFeatures(t){
  var ev=S.stemEvents||[], best=null, bd=0.04;
  for(var i=0;i<ev.length;i++){ var d=Math.abs(ev[i].t-t); if(d<bd){ bd=d; best=ev[i]; } }
  return best ? best.x : null;
}
function groupAt(t){ return S.hits.filter(function(h){ return Math.abs(h.t-t)<0.025; }); }
function replaceAt(t, set){
  S.clean=null;
  S.hits=S.hits.filter(function(h){ return Math.abs(h.t-t)>=0.025; });
  set.forEach(function(d){ S.hits.push({t:t, d:d, v:0.85}); });
  S.hits.sort(function(a,b){ return a.t-b.t || a.d-b.d; });
}
function groupsAround(t0,t1){
  var out=[]; S.hits.forEach(function(h){ if(h.t<t0||h.t>t1) return; var g=out[out.length-1];
    if(g && h.t-g.t<0.025){ if(g.ds.indexOf(norm(h.d))<0) g.ds.push(norm(h.d)); } else out.push({t:h.t, ds:[norm(h.d)]}); });
  return out;
}
function isFixed(t){ return S.corr.some(function(c){ return Math.abs(c.t-t)<0.025; }); }
function showAt(t){ S.offset=Math.max(0,t+0.06+S.syncMs/1000); resetPointers(); }
function fmtT(t){ var m=Math.floor(t/60), s=(t%60); return m+':'+(s<10?'0':'')+s.toFixed(2); }
function openEdit(){
  if(S.mode!=='buffer' || !S.hits.length) return;
  if(S.playing) pause();
  ED.center=Math.max(0,S.offset-S.syncMs/1000); ED.sel=null;
  $('editSheet').hidden=false; renderEdit();
}
function closeEdit(){ $('editSheet').hidden=true; ED.sel=null; }
function renderEdit(){
  var gs=groupsAround(ED.center-1.6, ED.center+0.6), list=$('hitList'); list.textContent='';
  if(ED.sel && !gs.some(function(g){ return Math.abs(g.t-ED.sel.t)<0.025; }) && !ED.sel.added) ED.sel=null;
  if(!ED.sel && gs.length){ var best=gs[0]; gs.forEach(function(g){ if(Math.abs(g.t-ED.center)<Math.abs(best.t-ED.center)) best=g; }); ED.sel=best; showAt(best.t); }
  if(ED.sel && ED.sel.added && !gs.some(function(g){ return Math.abs(g.t-ED.sel.t)<0.025; })) gs.push(ED.sel), gs.sort(function(a,b){return a.t-b.t;});
  if(!gs.length){ var e=document.createElement('div'); e.className='empty'; e.textContent=t('noHitsHere'); list.appendChild(e); }
  gs.forEach(function(g){
    var b=document.createElement('button'); b.type='button';
    var tm=document.createElement('span'); tm.className='tm'; tm.textContent=fmtT(g.t); b.appendChild(tm);
    b.appendChild(document.createTextNode(g.ds.length? g.ds.map(function(d){return ED_SHORT[d];}).join(' + ') : t('noHit')));
    if(ED.sel && Math.abs(ED.sel.t-g.t)<0.025) b.className='sel';
    if(isFixed(g.t)) b.className+=' fixed';
    b.addEventListener('click', function(){ ED.sel=g; showAt(g.t); renderEdit(); });
    list.appendChild(b);
  });
  var cur=ED.sel ? groupsAround(ED.sel.t-0.02, ED.sel.t+0.02)[0] : null, ds=cur?cur.ds:[];
  Array.prototype.forEach.call($('drumGrid').children, function(btn){ var d=+btn.dataset.d; btn.disabled=!ED.sel; btn.setAttribute('aria-pressed', ds.indexOf(d)>=0?'true':'false'); });
  $('edTime').textContent=fmtT(ED.center);
  $('edListen').disabled=!ED.sel;
  var sl=list.querySelector('.sel'); if(sl && sl.scrollIntoView) sl.scrollIntoView({inline:'center', block:'nearest'});
}
function buildDrumGrid(){ $('drumGrid').textContent=''; ED_NAMES.forEach(function(n,d){ var b=document.createElement('button'); b.type='button'; b.dataset.d=d; b.textContent=n; b.addEventListener('click', function(){ toggleDrum(d); }); $('drumGrid').appendChild(b); }); }
buildDrumGrid();
function toggleDrum(d){
  if(!ED.sel) return;
  var t=ED.sel.t, grp=groupAt(t), before=grp.map(function(h){return norm(h.d);}), set=before.filter(function(x,i,a){return a.indexOf(x)===i;});
  var i=set.indexOf(d); if(i>=0) set.splice(i,1); else set.push(d);
  if(d===2 && i<0) set=set.filter(function(x){return x!==3;}); if(d===3 && i<0) set=set.filter(function(x){return x!==2;});
  var fx=null; grp.forEach(function(h){ if(h.x && !fx) fx=h.x; });
  if(!fx) fx=eventFeatures(t);   // a hit from the full-song pass, or a hit the detector missed
  var c=S.corr.filter(function(c){ return Math.abs(c.t-t)<0.025; })[0];
  if(!c){ c={t:Math.round(t*10000)/10000, before:set.length&&i<0?before:before, after:[], x:fx}; S.corr.push(c); }
  c.after=set.slice().sort();
  replaceAt(t, set); if(fx) groupAt(t).forEach(function(h){ h.x=fx; });
  buildTimeline(); saveCorrections(); ED.sel={t:t, ds:set, added:ED.sel.added && !set.length}; showAt(t);
  hitPadQuiet(d, i<0);
  renderEdit();
}
function hitPadQuiet(d, on){ if(!on) return; var id=['kick','snare','hh','hh','t1','t2','ft','ride','c1'][d]; if(id==='snare') playSnare('center',0.8); else if(d===2||d===3) playHat(d===3?'open':'closed'); else if(id) hitPad(id); }
$('editBtn').addEventListener('click', openEdit);
$('edDone').addEventListener('click', closeEdit);
$('edPrev').addEventListener('click', function(){ ED.center=Math.max(0,ED.center-1); ED.sel=null; showAt(ED.center); renderEdit(); });
$('edNext').addEventListener('click', function(){ ED.center=Math.min(S.duration,ED.center+1); ED.sel=null; showAt(ED.center); renderEdit(); });
$('edAdd').addEventListener('click', function(){ var at=Math.round(ED.center*1000)/1000; ED.sel={t:at, ds:[], added:true}; showAt(at); renderEdit(); $('edHint').textContent=t('editHintAdd'); });
var snipTimer=null;
$('edListen').addEventListener('click', function(){
  if(!ED.sel) return; var t=ED.sel.t; clearTimeout(snipTimer);
  S.offset=Math.max(0,t-1.0+S.syncMs/1000); play();
  snipTimer=setTimeout(function(){ if(S.playing) pause(); showAt(t); }, 1400);
});
$('edShare').addEventListener('click', function(){
  if(!S.corr.length){ setMsg(t('noCorrections')); return; }
  // fill in sound numbers for corrections saved before they were recorded
  var corr=S.corr.map(function(c){ return c.x ? c : Object.assign({}, c, {x:eventFeatures(c.t)}); });
  var data={app:'drum-viz', kind:'hit-corrections', version:2, created:new Date().toISOString(), appVersion:APP_VERSION,
    features:{count:46, about:'per hit: the 46 sound measurements the classifier uses (band levels, decay, spectral shape); no audio'},
    song:{name:S.songName||'', duration:Math.round(S.duration*100)/100, bpm:S.bpm, hits:S.hits.length},
    labels:['kick','snare','hh_closed','hh_open','tom_high','tom_mid','tom_floor','ride','crash'],
    corrections:corr};
  var name='drum-corrections-'+new Date().toISOString().slice(0,10)+'.json', blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  var file=null; try{ file=new File([blob],name,{type:'application/json'}); }catch(e){}
  if(file && navigator.canShare && navigator.canShare({files:[file]})){
    navigator.share({files:[file], title:t('shareTitle')}).catch(function(){});
  } else {
    var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
});
// ---------------- first-visit introduction ----------------
function showIntro(){ $('intro').hidden=false; }
$('introOk').addEventListener('click', function(){ $('intro').hidden=true; try{ localStorage.setItem('introSeen','1'); }catch(e){} });
// ---------------- about, privacy and licenses ----------------
var APP_VERSION='0.12.0';
function openAbout(){
  $('intro').hidden=true; try{ localStorage.setItem('introSeen','1'); }catch(e){}
  $('aboutVer').textContent=t('version')+' '+APP_VERSION;
  if(window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App && Capacitor.Plugins.App.getInfo)
    Capacitor.Plugins.App.getInfo().then(function(i){ $('aboutVer').textContent=t('version')+' '+i.version+' ('+i.build+')'; }).catch(function(){});
  $('about').hidden=false;
}
$('aboutBtn').addEventListener('click', openAbout);
$('setAbout').addEventListener('click', function(){ closeSettings(); openAbout(); });
$('aboutOk').addEventListener('click', function(){ $('about').hidden=true; });
$('about').addEventListener('click', function(e){ if(e.target===this) this.hidden=true; });
$('helpBtn').addEventListener('click', showIntro);
try{ if(!localStorage.getItem('introSeen')) showIntro(); }catch(e){ showIntro(); }

// ---------------- drum along with music from another app ----------------
function rebuildAudio(){
  setSessionType();
  var old=S.ctx; if(!old) return;
  if(S.playing) pause();
  S.ctx=null; S.padBus=null; PADS=null; S.unlocked=false; S.clkOff=null;
  try{ old.close(); }catch(e){}
  ensureCtx(); unlockAudio();
}
// coming back from Spotify (or a call): reconnect our audio
function wake(){ if(S.ctx && S.ctx.state!=='running'){ try{ S.ctx.resume(); }catch(e){} } }
document.addEventListener('visibilitychange', function(){ if(!document.hidden) wake(); });
window.addEventListener('pageshow', wake); window.addEventListener('focus', wake);
$('mixOthers').checked=S.mixOthers; $('mixHint').hidden=!S.mixOthers;
$('mixOthers').addEventListener('change', function(){
  S.mixOthers=this.checked; try{ localStorage.setItem('mixOthers', S.mixOthers?'1':'0'); }catch(e){}
  $('mixHint').hidden=!S.mixOthers;
  // iOS fixes the mixing mode when audio starts, so restart our audio in the new mode
  rebuildAudio();
  if(!navigator.audioSession && S.mixOthers) setMsg(t('noSession'));
});
// ---------------- language switch ----------------
window.onLangChange=function(){
  NAMES=t('names'); ED_NAMES=t('edNames'); ED_SHORT=t('edShort'); buildDrumGrid();
  updateInfo(); setMsg(''); if(S.songName) $('fname').textContent=S.songName;
  S.lastHitIdx=-1; showName(-1); if(!$('editSheet').hidden) renderEdit(); if($('bsSvg').firstChild) bsLabels(); renderSongs(); paintLoop();
};
$('langBtn').addEventListener('click', function(){ setLang(LANG==='he'?'en':'he'); });
buildKit(); clearTimeline(); paintRange(seekEl); requestAnimationFrame(loop);
document.addEventListener('visibilitychange', function(){ if(!document.hidden && S.ctx && S.playing && S.ctx.state!=='running') S.ctx.resume(); });
// ---------------- inside the Android app ----------------
// The Android app (Capacitor) carries every file inside it, so it needs no offline cache; the phone's
// back button closes whatever is open, then pauses, then leaves the app.
var NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
if(NATIVE){
  document.documentElement.classList.add('native');
  var CapApp = Capacitor.Plugins && Capacitor.Plugins.App;
  if(CapApp) CapApp.addListener('backButton', function(){
    var pc=document.getElementById('problemCard');
    if(pc && pc.style.display!=='none'){ pc.style.display='none'; return; }
    if(!$('cal').hidden){ endCal(); return; }
    if(!$('bigSnare').hidden){ closeBigSnare(); return; }
    if(!$('editSheet').hidden){ closeEdit(); return; }
    if(!$('setSheet').hidden){ closeSettings(); return; }
    if(!$('about').hidden){ $('about').hidden=true; return; }
    if(!$('intro').hidden){ $('intro').hidden=true; try{ localStorage.setItem('introSeen','1'); }catch(e){} return; }
    if(!$('diag').hidden){ $('diag').hidden=true; return; }
    if(S.playing){ pause(); return; }
    CapApp.exitApp();
  });
}
if(!NATIVE && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)){
  window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
}
