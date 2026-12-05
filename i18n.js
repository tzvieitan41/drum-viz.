'use strict';
// Interface language: Hebrew (right-to-left) or English. Picked from the phone's language the first
// time, then remembered; the EN / עב button in the header switches it.
var LANG = (function(){
  try{ var s=localStorage.getItem('lang'); if(s==='he'||s==='en') return s; }catch(e){}
  return /^he|^iw/i.test(navigator.language||'') ? 'he' : 'en';
})();
var STR = {
  he: {
    appName:'StikkoDrum', shortName:'StikkoDrum', langBtn:'EN', langBtnAria:'Switch to English',
    help:'איך משתמשים', kit:'מערכת תופים',
    calTap:'הקש על המסך בדיוק עם כל צליל', cancel:'ביטול',
    analyzing:'מנתח את השיר…', loading:'טוען את הקובץ…', decoding:'מפענח שמע…',
    separating:'מפריד את התופים מהשיר…', cleaning:'מנקה את ערוץ התופים…', loadingModel:'טוען את מודל ה-AI (פעם ראשונה בלבד)…',
    padHint:'הקש על תוף או מצילה בתמונה כדי לנגן בעצמך',
    mixLabel:'לנגן עם שיר מאפליקציה אחרת', mixHint:'הפעל שיר בספוטיפיי או באפליקציה אחרת, וחזור לכאן לתופף. מתג השקט: על צלצול.',
    pick:'בחר שיר או וידאו', noFile:'לא נבחר קובץ',
    noSound:'אין צליל? הקש פעם אחת על המסך. אם עדיין שקט, בדוק שעוצמת הקול לא על אפס.',
    seek:'מיקום בשיר', stop:'עצור', playPause:'נגן / השהה', edit:'תיקון מכות',
    listenGroup:'מה לשמוע', mix:'שיר מלא', drums:'רק תופים', rest:'בלי תופים',
    sync:'סנכרון', calBtn:'כיול בהקשות', reset:'איפוס', syncHint:'ימינה = התופים מאחרים · באוזניות בלוטות׳ לחץ "כיול בהקשות"',
    editTitle:'תיקון מכות', back1:'שנייה אחורה', fwd1:'שנייה קדימה', done:'סיום',
    editHint:'בחר מכה מהרשימה, ואז סמן אילו תופים באמת נוגנו בה.', editHintAdd:'סמן את התופים של המכה החסרה. אפשר גם להקיש עליהם בתמונה.',
    listenHit:'▶ השמע את המכה', addHit:'+ מכה חסרה כאן', share:'שלח תיקונים', noHitsHere:'אין מכות בקטע הזה', noHit:'אין מכה',
    noCorrections:'עוד אין תיקונים לשלוח.', shareTitle:'תיקוני מכות',
    introTitle:'ברוך הבא ל-StikkoDrum',
    intro1:'<b>בחר שיר או וידאו</b> מהטלפון. האפליקציה מפרידה את התופים ומזהה כל מכה. בפעם הראשונה שפותחים שיר זה לוקח קצת זמן.',
    intro2:'<b>לחץ ▶</b> וצפה במערכת מנגנת יחד עם השיר. "רק תופים" ו"בלי תופים" משנים מה שומעים.',
    intro3:'<b>הקש על התופים בתמונה</b> כדי לנגן בעצמך, גם יחד עם השיר.',
    intro4:'<b>אוזניות בלוטות\'?</b> לחץ "כיול בהקשות" כדי שהתמונה תתאים לצליל.',
    intro5:'<b>ראית מכה לא נכונה?</b> לחץ ✎, תקן, ושלח לנו את התיקונים. כך האפליקציה לומדת להיות מדויקת יותר.',
    introOk:'יאללה, מתחילים',
    sepFailed:'הפרדת התופים לא הצליחה במכשיר הזה, אז הזיהוי נעשה על השיר המלא (פחות מדויק).',
    openFailed:'לא הצלחתי לפתוח את הקובץ: ', mixOff:'כיביתי את "לנגן עם שיר מאפליקציה אחרת" כדי שהשיר שבחרת יישמע.',
    tempo:'קצב', hits:'מכות', live:'זיהוי חי',
    calFew:'לא נקלטו מספיק הקשות. נסה שוב.', calUneven:'ההקשות לא היו אחידות מספיק. נסה שוב בקצב קבוע.', calSet:'הסנכרון נקבע ל־',
    liveMode:'לא ניתן היה לפענח את השמע מראש — הזיהוי ייעשה בזמן אמת (פחות מדויק).', unsupported:'הקובץ לא נתמך בדפדפן הזה.',
    noSession:'הדפדפן הזה לא מאפשר לבחור איך הצליל מתערבב. אם השיר באפליקציה השנייה נעצר, עדכן את iOS לגרסה האחרונה.',
    etaSec:'נותרו בערך {n} שניות', etaMin:'נותרו בערך {n} דקות', eta1Min:'נותרה בערך דקה', canceled:'בוטל. אפשר לבחור שיר אחר.',
    speed:'מהירות', speedAria:'מהירות השיר', loop:'לופ', loopSetA:'לופ: סמן סוף', loopOn:'לופ', slowing:'מכין את השיר במהירות {n}…',
    loopHintA:'נקודת ההתחלה סומנה. לחץ שוב על "לופ" בסוף הקטע.', loopHintOn:'הקטע חוזר על עצמו. לחיצה נוספת על "לופ" מבטלת.', loopShort:'הקטע קצר מדי. סמן סוף רחוק יותר.',
    mySongs:'השירים שלי', mySongsNote:'נפתחים מיד, בלי לחכות שוב', removeSong:'הסר מהרשימה', songGone:'השיר כבר לא שמור בטלפון. בחר אותו שוב.', ready:'מוכן',
    aboutLink:'אודות, פרטיות ורישיונות', aboutTitle:'אודות', close2:'סגור', version:'גרסה',
    aboutWhat:'רואים איך מנגנים את התופים בכל שיר: האפליקציה מפרידה את התופים, מזהה כל מכה ומציגה מערכת תופים שמנגנת יחד עם השיר.',
    aboutPrivacyT:'פרטיות',
    aboutPriv1:'<b>השירים שלך לא יוצאים מהטלפון.</b> הניתוח והפרדת התופים נעשים כולם במכשיר.',
    aboutPriv2:'אין הרשמה, אין פרסומות ואין מעקב. נשמרים בטלפון רק ערוץ התופים של שירים שפתחת, ההגדרות והתיקונים שלך.',
    aboutPriv3:'תיקוני מכות ודיווחי תקלות נשלחים רק כשאתה לוחץ "שלח", ורק למי שאתה בוחר.',
    aboutPolicy:'מדיניות הפרטיות המלאה',
    aboutCreditsT:'תודות ורישיונות',
    aboutLicenses:'טקסט הרישיונות',
    aboutSongs:'הזכויות בשירים שאתה פותח שייכות לבעליהם. האפליקציה מיועדת לשימוש אישי בשירים שמותר לך להשמיע.',
    bigSnare:'סנר מורחב', bigSnareShort:'סנר',
    artShot:'מקל על מקל', artCenter:'מכה במרכז', artEdge:'מכה בשוליים', artGhost:'גוסט נוט', artRim:'רימשוט', artSide:'קרוס סטיק', artRoll:'רול', artBuzz:'באז רול',
    bsHelp1:'<b>מרכז העור</b> = מכה חזקה ומלאה. <b>לכיוון השוליים</b> = חלש ודק יותר, עד גוסט נוט.',
    bsHelp2:'<b>על החישוק</b> = רימשוט. <b>על החישוק הקרוב אליך</b> (למטה) = קרוס סטיק. <b>על המקל ששוכב על העור</b> = מכה של מקל על מקל.',
    bsHelp3:'<b>שתי אצבעות מוחזקות</b> = רול. הזז אותן למעלה למהיר יותר, למטה לאיטי יותר.',
    bsHelp4:'<b>אצבע אחת מוחזקת</b> = באז רול. אפשר גם לחיצה ארוכה על הסנר בתמונה כדי לפתוח את המסך הזה.',
    viewAngle:'בזווית', viewTop:'מלמעלה', viewAria:'החלפת זווית הצפייה', laneAria:'המכות הבאות',
    laneRows:['מצלות','היי-האט','טומים','סנר','בס'],
    names:['תוף בס','סנר','היי-האט סגור','היי-האט פתוח','טום גבוה','טום אמצעי','טום רצפה','רייד','קראש','קראש 2'],
    edNames:['בס','סנר','היי-האט סגור','היי-האט פתוח','טום גבוה','טום אמצעי','טום רצפה','רייד','קראש'],
    edShort:['בס','סנר','HH','HH פתוח','טום 1','טום 2','טום רצפה','רייד','קראש']
  },
  en: {
    appName:'StikkoDrum', shortName:'StikkoDrum', langBtn:'עב', langBtnAria:'עברית',
    help:'How to use', kit:'Drum kit',
    calTap:'Tap the screen exactly with each click', cancel:'Cancel',
    analyzing:'Analyzing the song…', loading:'Loading the file…', decoding:'Decoding audio…',
    separating:'Separating the drums from the song…', cleaning:'Cleaning the drum track…', loadingModel:'Loading the AI model (first time only)…',
    padHint:'Tap a drum or cymbal in the picture to play it yourself',
    mixLabel:'Play along with music from another app', mixHint:'Start a song in Spotify or another app, then come back here and drum. Silent switch: off.',
    pick:'Choose a song or video', noFile:'No file chosen',
    noSound:'No sound? Tap the screen once. If it is still silent, check that the volume is not at zero.',
    seek:'Position in song', stop:'Stop', playPause:'Play / pause', edit:'Correct hits',
    listenGroup:'What to hear', mix:'Full song', drums:'Drums only', rest:'No drums',
    sync:'Sync', calBtn:'Tap to calibrate', reset:'Reset', syncHint:'Right = drums appear later · with Bluetooth headphones, tap "Tap to calibrate"',
    editTitle:'Correct hits', back1:'One second back', fwd1:'One second forward', done:'Done',
    editHint:'Pick a hit from the list, then mark which drums were really played.', editHintAdd:'Mark the drums of the missed hit. You can also tap them in the picture.',
    listenHit:'▶ Play this hit', addHit:'+ Missed hit here', share:'Send corrections', noHitsHere:'No hits in this part', noHit:'No hit',
    noCorrections:'No corrections to send yet.', shareTitle:'Hit corrections',
    introTitle:'Welcome to StikkoDrum',
    intro1:'<b>Choose a song or video</b> from your phone. The app separates the drums and finds every hit. The first time you open a song this takes a little while.',
    intro2:'<b>Press ▶</b> and watch the kit play along with the song. "Drums only" and "No drums" change what you hear.',
    intro3:'<b>Tap the drums in the picture</b> to play them yourself, also along with the song.',
    intro4:'<b>Bluetooth headphones?</b> Press "Tap to calibrate" so the picture matches the sound.',
    intro5:'<b>Saw a wrong hit?</b> Press ✎, fix it, and send us the corrections. That is how the app learns to be more accurate.',
    introOk:"Let's go",
    sepFailed:'Drum separation did not work on this device, so hits are found in the full song (less accurate).',
    openFailed:'Could not open the file: ', mixOff:'Turned off "Play along with music from another app" so your song can be heard.',
    tempo:'Tempo', hits:'Hits', live:'Live detection',
    calFew:'Not enough taps were caught. Try again.', calUneven:'The taps were not steady enough. Try again at an even pace.', calSet:'Sync set to ',
    liveMode:'The audio could not be decoded in advance, so hits are found live (less accurate).', unsupported:'This browser does not support the file.',
    noSession:'This browser cannot choose how sounds mix. If the other app stops, update iOS to the latest version.',
    etaSec:'About {n} seconds left', etaMin:'About {n} minutes left', eta1Min:'About a minute left', canceled:'Canceled. You can choose another song.',
    speed:'Speed', speedAria:'Song speed', loop:'Loop', loopSetA:'Loop: mark end', loopOn:'Loop', slowing:'Preparing the song at {n}…',
    loopHintA:'Start marked. Tap "Loop" again at the end of the part.', loopHintOn:'The part repeats. Tap "Loop" again to stop.', loopShort:'That part is too short. Mark the end later.',
    mySongs:'My songs', mySongsNote:'Open instantly, no waiting again', removeSong:'Remove from list', songGone:'This song is no longer saved on the phone. Choose it again.', ready:'ready',
    aboutLink:'About, privacy and licenses', aboutTitle:'About', close2:'Close', version:'Version',
    aboutWhat:'See how the drums are played in any song: the app separates the drums, finds every hit and shows a drum kit playing along with the song.',
    aboutPrivacyT:'Privacy',
    aboutPriv1:'<b>Your songs never leave your phone.</b> All analysis and drum separation happen on the device.',
    aboutPriv2:'No sign-up, no ads and no tracking. Only the drum track of songs you opened, your settings and your corrections are kept on the phone.',
    aboutPriv3:'Hit corrections and problem reports are sent only when you tap "Send", and only to whoever you choose.',
    aboutPolicy:'Full privacy policy',
    aboutCreditsT:'Credits and licenses',
    aboutLicenses:'License texts',
    aboutSongs:'The rights in the songs you open belong to their owners. The app is meant for personal use with songs you are allowed to play.',
    bigSnare:'Big snare', bigSnareShort:'Snare',
    artShot:'Stick shot', artCenter:'Center hit', artEdge:'Edge hit', artGhost:'Ghost note', artRim:'Rimshot', artSide:'Cross-stick', artRoll:'Roll', artBuzz:'Buzz roll',
    bsHelp1:'<b>Center of the head</b> = full, strong hit. <b>Toward the edge</b> = softer and thinner, down to a ghost note.',
    bsHelp2:'<b>On the rim</b> = rimshot. <b>On the rim nearest you</b> (bottom) = cross-stick. <b>On the stick lying on the head</b> = stick shot.',
    bsHelp3:'<b>Hold two fingers</b> = roll. Slide them up for faster, down for slower.',
    bsHelp4:'<b>Hold one finger</b> = buzz roll. You can also long-press the snare in the picture to open this screen.',
    viewAngle:'Angled', viewTop:'Top', viewAria:'Switch camera angle', laneAria:'Coming hits',
    laneRows:['Cymbals','Hi-hat','Toms','Snare','Kick'],
    names:['Kick','Snare','Hi-hat closed','Hi-hat open','High tom','Mid tom','Floor tom','Ride','Crash','Crash 2'],
    edNames:['Kick','Snare','Hi-hat closed','Hi-hat open','High tom','Mid tom','Floor tom','Ride','Crash'],
    edShort:['Kick','Snare','HH','HH open','Tom 1','Tom 2','Floor tom','Ride','Crash']
  }
};
function t(k){ var v=STR[LANG][k]; return v===undefined ? STR.he[k] : v; }
// fills every element marked data-i18n (text), data-i18n-html (markup we wrote), data-i18n-aria (screen-reader label)
function applyLang(){
  var root=document.documentElement; root.lang=LANG; root.dir=LANG==='he'?'rtl':'ltr';
  document.title=t('appName');
  var m=document.querySelector('meta[name="apple-mobile-web-app-title"]'); if(m) m.setAttribute('content', t('shortName'));
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function(el){ el.textContent=t(el.getAttribute('data-i18n')); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function(el){ el.innerHTML=t(el.getAttribute('data-i18n-html')); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function(el){ el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
}
function setLang(l){ LANG=l; try{ localStorage.setItem('lang', l); }catch(e){} applyLang(); if(window.onLangChange) window.onLangChange(); }
applyLang();
