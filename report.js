'use strict';
// Problem reporter. Loaded first, before everything else, and written in old-style JavaScript so it still
// runs on old or unusual phone browsers (Xiaomi, Samsung, UC...). When something fails it shows a card
// with what went wrong and which browser this is, a button to send that to us, and on Android a button
// to open the app in Chrome instead. It also checks at start that the browser has what the app needs.
(function(){
  var probs=[], shown=false, card=null;
  var UA=navigator.userAgent||'';
  var HE=function(){ try{ var l=localStorage.getItem('lang'); if(l) return l==='he'; }catch(e){} return /^he|^iw/i.test(navigator.language||''); };
  var T={
    he:{title:'משהו לא עבד', body:'הדפדפן הזה נתקל בבעיה. אפשר לשלוח לנו את הפרטים, וזה יעזור לנו לתקן.', send:'שלח דיווח', copy:'הדיווח הועתק. הדבק אותו בוואטסאפ.', chrome:'פתח בכרום', close:'סגור',
        old:'הדפדפן הזה ישן מדי או חסרים בו חלקים שהאפליקציה צריכה.', tryChrome:'מומלץ לפתוח בכרום.', stall:'הניתוח נתקע ולא התקדם.', browser:'דפדפן'},
    en:{title:'Something went wrong', body:'This browser ran into a problem. You can send us the details, which helps us fix it.', send:'Send report', copy:'Report copied. Paste it into WhatsApp.', chrome:'Open in Chrome', close:'Close',
        old:'This browser is too old or is missing parts the app needs.', tryChrome:'Opening it in Chrome is recommended.', stall:'The analysis got stuck and stopped moving.', browser:'Browser'}
  };
  function tr(k){ return T[HE()?'he':'en'][k]; }
  function browserName(){
    var m;
    if(/MiuiBrowser\/([\d.]+)/.test(UA)) return 'Xiaomi Mi Browser '+RegExp.$1;
    if(/XiaoMi/i.test(UA)) return 'Xiaomi browser';
    if(/SamsungBrowser\/([\d.]+)/.test(UA)) return 'Samsung Internet '+RegExp.$1;
    if(/UCBrowser\/([\d.]+)/.test(UA)) return 'UC Browser '+RegExp.$1;
    if(/HeyTapBrowser|OppoBrowser/i.test(UA)) return 'Oppo/Realme browser';
    if(/HuaweiBrowser\/([\d.]+)/.test(UA)) return 'Huawei browser '+RegExp.$1;
    if(/OPR\/([\d.]+)/.test(UA)) return 'Opera '+RegExp.$1;
    if(/FBAN|FBAV|Instagram|WhatsApp|Line\//.test(UA)) return 'In-app browser (Facebook/Instagram/WhatsApp)';
    if(/EdgA?\/([\d.]+)/.test(UA)) return 'Edge '+RegExp.$1;
    if(/CriOS\/([\d.]+)/.test(UA)) return 'Chrome iOS '+RegExp.$1;
    if(/FxiOS|Firefox\/([\d.]+)/.test(UA)) return 'Firefox';
    if((m=UA.match(/Chrome\/([\d.]+)/))) return 'Chrome '+m[1];
    if(/Safari/.test(UA)&&/Version\/([\d.]+)/.test(UA)) return 'Safari '+RegExp.$1;
    return 'unknown';
  }
  var isAndroid=/Android/i.test(UA), isRealChrome=/Chrome\//.test(UA) && !/MiuiBrowser|XiaoMi|SamsungBrowser|UCBrowser|OPR\/|EdgA|HeyTap|Huawei|wv\)|FBAN|Instagram|; wv/.test(UA);

  function simdOK(){ try{ return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); }catch(e){ return false; } }
  function features(){
    var f={};
    f.audio=!!(window.AudioContext||window.webkitAudioContext);
    f.promise=typeof Promise!=='undefined'; f.fetch=typeof fetch!=='undefined';
    f.wasm=typeof WebAssembly==='object'; f.simd=f.wasm&&simdOK();
    f.worker=typeof Worker!=='undefined'; f.idb=!!window.indexedDB;
    f.blob=typeof Blob!=='undefined' && !!(window.URL&&URL.createObjectURL);
    return f;
  }
  function report(){
    var f=features(), fs=[]; for(var k in f) fs.push(k+(f[k]?'✓':'✗'));
    var lines=['StikkoDrum problem report'+(window.Capacitor?' (Android app)':''), 'when: '+new Date().toISOString(), 'page: '+location.href,
      'browser: '+browserName(), 'ua: '+UA, 'screen: '+screen.width+'x'+screen.height+' @'+(window.devicePixelRatio||1),
      'features: '+fs.join(' ')];
    for(var i=0;i<probs.length&&i<6;i++) lines.push('problem '+(i+1)+': '+probs[i]);
    return lines.join('\n');
  }
  function el(tag, css, text){ var e=document.createElement(tag); if(css) e.style.cssText=css; if(text!=null) e.textContent=text; return e; }
  function show(main){
    if(!document.body){ document.addEventListener('DOMContentLoaded', function(){ show(main); }); return; }
    if(card){ card.querySelector('.rpMain').textContent=main||tr('body'); card.querySelector('.rpDet').textContent=report(); card.style.display='block'; return; }
    card=el('div','position:fixed;left:10px;right:10px;bottom:10px;z-index:99;background:#1b1f28;color:#eef0f4;border:1px solid #f5a524;border-radius:14px;padding:14px;font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6);max-height:70vh;overflow:auto');
    card.setAttribute('dir', HE()?'rtl':'ltr'); card.setAttribute('role','alert'); card.id='problemCard';
    card.appendChild(el('div','font-weight:700;font-size:16px;margin-bottom:4px;color:#f5c46b',tr('title')));
    var mn=el('div','',main||tr('body')); mn.className='rpMain'; card.appendChild(mn);
    card.appendChild(el('div','margin-top:6px;color:#aab',tr('browser')+': '+browserName()));
    var det=el('pre','direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-word;font-size:11px;background:#0d0f14;border-radius:8px;padding:8px;margin:8px 0;max-height:120px;overflow:auto;color:#9aa',report()); det.className='rpDet'; card.appendChild(det);
    var row=el('div','display:flex;gap:8px;flex-wrap:wrap'); card.appendChild(row);
    var bcss='border:0;border-radius:10px;padding:9px 14px;font:inherit;font-weight:700;';
    var send=el('button',bcss+'background:#f5a524;color:#1b1205',tr('send')); send.type='button'; row.appendChild(send);
    send.onclick=function(){ var txt=report();
      if(navigator.share){ navigator.share({title:'StikkoDrum', text:txt}).catch(function(){}); return; }
      copy(txt); };
    if(isAndroid && !isRealChrome && !window.Capacitor){
      var ch=el('button',bcss+'background:#2b3140;color:#fff',tr('chrome')); ch.type='button'; row.appendChild(ch);
      ch.onclick=openInChrome;
    }
    var cl=el('button',bcss+'background:transparent;color:#ccd;border:1px solid #444',tr('close')); cl.type='button'; row.appendChild(cl);
    cl.onclick=function(){ card.style.display='none'; };
    document.body.appendChild(card);
  }
  function copy(txt){
    function done(){ alertLine(tr('copy')); }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done, fallback); } else fallback();
    function fallback(){ var ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){} ta.remove(); }
  }
  function alertLine(s){ if(!card) return; var d=el('div','margin-top:8px;color:#8fd18f;font-weight:700',s); card.appendChild(d); setTimeout(function(){ d.remove(); },4000); }
  function openInChrome(){
    var u=location.href.replace(/^https?:\/\//,'');
    location.href='intent://'+u+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent('https://play.google.com/store/apps/details?id=com.android.chrome')+';end';
  }
  function add(where, msg){
    var s=where+': '+String(msg||'').slice(0,300);
    for(var i=0;i<probs.length;i++) if(probs[i]===s) return;
    probs.push(s);
  }
  // public: the app calls this when something important fails (shown = shown to the person now)
  window.reportProblem=function(where, err, showNow, mainText){
    add(where, err && (err.message||err.name) ? (err.name||'')+' '+(err.message||'') : err);
    if(showNow){ shown=true; show(mainText); }
    else if(card && card.style.display!=='none') card.querySelector('.rpDet').textContent=report();
  };
  window.problemReport=report;
  window.addEventListener('error', function(e){
    // a failed <script>, image or sound file shows up here too
    if(e && e.target && e.target!==window && (e.target.src||e.target.href)){ window.reportProblem('load', e.target.src||e.target.href, /\.js/.test(e.target.src||'')); return; }
    var where=(e.filename||'').split('/').pop()+':'+(e.lineno||0);
    window.reportProblem('error '+where, e.message||e.error, true);
  }, true);
  window.addEventListener('unhandledrejection', function(e){
    var r=e && e.reason; window.reportProblem('promise', r, false);
  });
  // check the browser has what the app needs
  var f=features(), miss=[];
  if(!f.audio) miss.push('Web Audio'); if(!f.promise) miss.push('Promise'); if(!f.fetch) miss.push('fetch');
  if(miss.length){ add('missing', miss.join(', ')); show(tr('old')+' '+tr('tryChrome')); }
  else { if(!f.wasm||!f.simd) add('no-ai', 'WebAssembly '+(f.wasm?'without SIMD':'missing')+' (drum separation will be skipped)');
         if(!f.worker) add('no-worker','Web Workers missing'); if(!f.idb) add('no-idb','IndexedDB missing (private mode?)'); }
  // if the progress overlay stops moving for 2 minutes, say so instead of leaving the person waiting
  var lastP=null, lastT=Date.now(), stallShown=false;
  setInterval(function(){
    var ov=document.getElementById('overlay'), bar=document.querySelector('#ovBar > *');
    if(!ov || ov.hidden){ lastT=Date.now(); lastP=null; return; }
    var p=(bar&&bar.style.width)+'|'+((document.getElementById('ovText')||{}).textContent||'');
    if(p!==lastP){ lastP=p; lastT=Date.now(); return; }
    if(!stallShown && Date.now()-lastT>120000){ stallShown=true; window.reportProblem('stall', p, true, tr('stall')+' '+(isAndroid&&!isRealChrome&&!window.Capacitor?tr('tryChrome'):'')); }
  }, 5000);
})();
