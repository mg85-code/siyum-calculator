/* Siyum Calculator - feedback chat (same pattern and storage as the other apps).
   Self-contained: injects its own button, styles and chat. Writes to the Firestore
   "feedback" collection with the "[Siyum Calculator] " prefix, which My Apps counts and shows. */
(function(){
  if(document.getElementById('hfb-fab'))return;
  var css='.hfb{--i:#1d2d50;--a:#b98f2f;--bg:#f8f6f1;--s:#fff;--b:rgba(40,40,30,.16);--t:#23232b;--d:#6c6a62}'+
  'html[data-theme=night] .hfb,html[data-theme=dark] .hfb{--i:#e8e4d6;--a:#d3a94a;--bg:#14161d;--s:#1d2029;--b:rgba(255,255,255,.16);--t:#ece9df;--d:#a09d92}'+
  '.hfb *{box-sizing:border-box}'+
  '#hfb-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:56px;height:56px;border-radius:28px;background:var(--i);color:var(--s);border:2px solid var(--a);box-shadow:0 8px 22px rgba(0,0,0,.3);display:grid;place-items:center;z-index:5;padding:0;cursor:pointer}'+
  '#hfb-chat{position:fixed;z-index:120;display:none;flex-direction:column;background:var(--bg);color:var(--t);inset:0;font-family:inherit}'+
  '#hfb-chat.show{display:flex}'+
  '@media(min-width:700px){#hfb-chat{inset:auto 24px 24px auto;width:400px;height:min(600px,calc(100vh - 48px));border:2px solid var(--a);border-radius:18px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.45)}}'+
  '.hfb-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;padding-top:calc(14px + env(safe-area-inset-top));border-bottom:1px solid var(--b);background:var(--s)}'+
  '.hfb-h b{font-size:19px;display:block;color:var(--i)}.hfb-h small{color:var(--d);font-size:12.5px}'+
  '.hfb-x{border:1px solid var(--b);background:var(--bg);color:var(--i);width:40px;height:40px;border-radius:20px;font-size:16px;padding:0;cursor:pointer}'+
  '.hfb-m{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}'+
  '.hfb-bub{max-width:82%;padding:10px 13px;border-radius:16px;font-size:15px;overflow-wrap:anywhere}'+
  '.hfb-bub.bot{background:var(--s);border:1px solid var(--b);border-bottom-left-radius:5px;align-self:flex-start}'+
  '.hfb-bub.me{background:var(--i);color:var(--s);border-bottom-right-radius:5px;align-self:flex-end}'+
  '.hfb-bub audio{display:block;margin-top:6px;max-width:200px;height:34px}'+
  '.hfb-c{padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:var(--s);border-top:1px solid var(--b)}'+
  '.hfb-in{display:flex;align-items:flex-end;gap:6px;background:var(--bg);border:1.5px solid var(--a);border-radius:26px;padding:4px 5px 4px 16px}'+
  '.hfb-in textarea{flex:1;border:0;outline:0;resize:none;font:inherit;font-size:16px;padding:10px 0;max-height:110px;min-height:44px;background:transparent;color:var(--t)}'+
  '.hfb-in button{width:42px;height:42px;border-radius:50%;border:0;display:grid;place-items:center;flex:none;padding:0;cursor:pointer}'+
  '#hfb-mic{background:var(--a);color:#fff}#hfb-mic.rec{background:#9a4a34;animation:hfbp 1.2s infinite}'+
  '#hfb-send{background:var(--i);color:var(--s)}'+
  '@keyframes hfbp{50%{box-shadow:0 0 0 6px rgba(154,74,52,.2)}}'+
  '#hfb-rec{display:none;align-items:center;gap:9px;background:var(--bg);border:1px solid var(--b);border-radius:14px;padding:8px 11px;font-size:13.5px;margin-bottom:8px}'+
  '#hfb-rec.show{display:flex}#hfb-rec audio{height:32px;max-width:170px}'+
  '#hfb-rec button{margin-left:auto;background:none;border:0;color:#9a4a34;font-size:13px;cursor:pointer}'+
  '.hfb-hp{position:absolute;left:-9999px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var root=document.createElement('div');root.className='hfb';
  root.innerHTML='<button id="hfb-fab" type="button" aria-label="Send feedback"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/></svg></button>'+
  '<div id="hfb-chat" role="dialog" aria-label="Feedback"><div class="hfb-h"><div><b>Feedback</b><small>Goes straight to the developer</small></div><button type="button" class="hfb-x" id="hfb-close" aria-label="Close feedback">\u2715</button></div>'+
  '<div class="hfb-m" id="hfb-msgs"><div class="hfb-bub bot">Hi! Tell me what you think of Siyum Calculator, or what you wish it had. Tap the mic to leave a voice note.</div></div>'+
  '<div class="hfb-c"><div id="hfb-rec"></div><input class="hfb-hp" id="hfb-hp" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<div class="hfb-in"><textarea id="hfb-text" rows="1" maxlength="900" placeholder="Type your feedback" aria-label="Your feedback"></textarea>'+
  '<button type="button" id="hfb-send" style="display:none" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button>'+
  '<button type="button" id="hfb-mic" aria-label="Voice note" title="Voice note: tap to record, tap again to stop, then send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg></button></div></div></div>';
  document.body.appendChild(root);
  var $=function(i){return document.getElementById(i)};
  var FLAG_RE=/\b(fuck(?:ing|ed)?|shit(?:ty)?|bitch|asshole|bastard|dick|cunt|whore|slut|nazi|kike|retard(?:ed)?|scam|fraud|sucks|garbage|hate (?:this|it)|piece of junk)\b|\u05d6\u05d5\u05e0\u05d4|\u05e9\u05e8\u05de\u05d5\u05d8\u05d4|\u05d7\u05d0\u05e8\u05d4|\u05e9\u05de\u05d5\u05e7|\u05e7\u05d0\u05e7\u05e2/i;
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var rec=null,blob=null,timer=null,stream=null,chunks=[],sec=0,sending=false,fbp=null;
  var CFG={projectId:'my-apps-33331',appId:'1:894812263925:web:2eadad69b340f4141efcbc',apiKey:'AIzaSyBOGMesB7arLJa3SxAsqnMeVs1LjyZmBsI',authDomain:'ai-finds.web.app'};
  function init(){
    if(fbp)return fbp;var B='https://www.gstatic.com/firebasejs/10.12.0/';
    fbp=Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]).then(function(m){
      var app=m[0].initializeApp(CFG,'hfb');return{U:m[1],F:m[2],auth:m[1].getAuth(app),db:m[2].getFirestore(app)}});
    fbp.catch(function(){fbp=null});return fbp;
  }
  function toast(t){addBub('bot',esc(t))}
  function addBub(c,h){var m=$('hfb-msgs');m.insertAdjacentHTML('beforeend','<div class="hfb-bub '+c+'">'+h+'</div>');m.scrollTop=m.scrollHeight}
  function recUI(){var bar=$('hfb-rec'),mic=$('hfb-mic');
    if(rec){bar.className='show';bar.innerHTML='<b id="hfb-rl">Recording\u2026 0:00</b><button type="button" id="hfb-rx">Cancel</button>';$('hfb-rx').onclick=function(){recStop(true)}}
    else if(blob){bar.className='show';bar.innerHTML='<b>Voice note ready</b><audio controls src="'+URL.createObjectURL(blob)+'"></audio><button type="button" id="hfb-rx">Remove</button>';$('hfb-rx').onclick=function(){blob=null;recUI();sync()}}
    else{bar.className='';bar.innerHTML=''}
    mic.classList.toggle('rec',!!rec)}
  function sync(){var has=!!$('hfb-text').value.trim()||!!blob;$('hfb-send').style.display=has?'grid':'none';$('hfb-mic').style.display=has&&!rec?'none':'grid'}
  function recStart(){
    if(!navigator.mediaDevices||!window.MediaRecorder){toast('Voice notes are not supported on this browser');return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
      stream=s;chunks=[];sec=0;rec=new MediaRecorder(s,{audioBitsPerSecond:24000});
      rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
      rec.onstop=function(){var t=rec&&rec.mimeType,keep=rec&&rec._keep;rec=null;clearInterval(timer);
        if(stream){stream.getTracks().forEach(function(x){x.stop()});stream=null}
        if(keep)blob=new Blob(chunks,{type:t||'audio/webm'});recUI();sync()};
      rec._keep=true;rec.start();recUI();
      timer=setInterval(function(){sec++;var e=$('hfb-rl');if(e)e.textContent='Recording\u2026 '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');if(sec>=90)recStop(false)},1000);
    }).catch(function(){rec=null;recUI();toast('Could not use the microphone')});
  }
  function recStop(discard){
    if(rec&&rec.state!=='inactive'){rec._keep=!discard;try{rec.stop()}catch(e){}}
    else{clearInterval(timer);if(discard&&stream){stream.getTracks().forEach(function(x){x.stop()});stream=null}rec=null;if(discard)recUI()}
  }
  function toUrl(b){return new Promise(function(r,j){var f=new FileReader();f.onload=function(){r(f.result)};f.onerror=j;f.readAsDataURL(b)})}
  function close(){recStop(true);blob=null;$('hfb-chat').classList.remove('show');$('hfb-fab').style.display=''}
  function open(){$('hfb-chat').classList.add('show');$('hfb-fab').style.display='none';recUI();$('hfb-text').focus()}
  $('hfb-fab').addEventListener('click',open);$('hfb-close').addEventListener('click',close);
  var ft=$('hfb-text');
  ft.addEventListener('input',function(){sync();ft.style.height='auto';ft.style.height=Math.min(ft.scrollHeight,110)+'px'});
  ft.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('hfb-send').click()}});
  $('hfb-mic').addEventListener('click',function(){if(rec)recStop(false);else recStart()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('hfb-chat').classList.contains('show'))close()});
  $('hfb-send').addEventListener('click',function(){
    if(sending)return;if($('hfb-hp').value){close();return}
    sending=true;
    Promise.resolve().then(function(){if(rec){recStop(false);return new Promise(function(r){setTimeout(r,450)})}}).then(function(){
      var text=ft.value.trim().slice(0,900);
      if(!text&&!blob){toast('Write a message or record a voice note');sending=false;return}
      var audio=null,tooBig=false;
      return(blob?toUrl(blob).then(function(u){if(u.length<=700000)audio=u;else tooBig=true},function(){}):Promise.resolve()).then(function(){
        if(tooBig&&!text)text='[A voice note was too long to send]';
        ft.value='';ft.style.height='auto';blob=null;recUI();sync();
        addBub('me',(text?esc(text):'\uD83C\uDFA4 Voice note')+(audio?'<audio controls src="'+audio+'"></audio>':''));
        var msg=('[Siyum Calculator] '+text).slice(0,1000);
        return init().then(function(x){
          return(x.auth.currentUser?Promise.resolve():x.U.signInAnonymously(x.auth)).then(function(){
            var dc={text:msg,name:'',createdAt:x.F.serverTimestamp()};
            if(audio)dc.audio=audio;if(FLAG_RE.test(text))dc.flagged=true;
            return x.F.addDoc(x.F.collection(x.db,'feedback'),dc)});
        }).then(function(){setTimeout(function(){addBub('bot','Got it, thank you.')},500);
          if(tooBig)setTimeout(function(){addBub('bot','The voice note was too long to attach, but your message still reached us.')},1100)},
          function(){addBub('bot','Could not send. Please try again.')});
      });
    }).then(function(){sending=false},function(){sending=false});
  });
  sync();
})();
