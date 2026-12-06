/* Siyum Calculator - optional Google sign-in + plan sync (kept separate so app updates never lose it).
   The app works fully without an account. When someone signs in with Google, saved plans
   sync to Firestore (siyumPlans/{uid}, readable only by that user) so they follow the phone.
   Local copy in localStorage stays the source of truth when offline. */
(function(){
  var CFG={projectId:'my-apps-33331',appId:'1:894812263925:web:2eadad69b340f4141efcbc',apiKey:'AIzaSyBOGMesB7arLJa3SxAsqnMeVs1LjyZmBsI',authDomain:'my-apps-33331.firebaseapp.com'};
  var auth=null,db=null,U=null,F=null,uid=null,btn=null,lab=null;
  function init(){
    if(window.__scfb)return window.__scfb;
    var B='https://www.gstatic.com/firebasejs/10.12.0/';
    window.__scfb=Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]).then(function(m){
      var app=m[0].initializeApp(CFG,'scsync');U=m[1];F=m[2];auth=U.getAuth(app);db=F.getFirestore(app);return true;});
    window.__scfb.catch(function(){window.__scfb=null});
    return window.__scfb;
  }
  function refresh(){
    if(!lab)return;
    lab.textContent=uid?'Plans syncing · Sign out':'Sign in to sync plans';
  }
  function localPlans(){try{return JSON.parse(localStorage.getItem('sc_plans'))||[]}catch(e){return[]}}
  window.__syncPush=function(plans){
    if(!uid||!db)return;
    var ts=Date.now();
    try{localStorage.setItem('sc_plans_ts',String(ts))}catch(e){}
    F.setDoc(F.doc(db,'siyumPlans',uid),{plans:JSON.stringify(plans),updatedAt:ts}).catch(function(){});
  };
  function pull(){
    if(!uid||!db)return;
    F.getDoc(F.doc(db,'siyumPlans',uid)).then(function(s){
      if(!s.exists()){var cur=localPlans();if(cur.length)window.__syncPush(cur);return}
      var d=s.data(),rts=Number(d.updatedAt)||0,lts=Number(localStorage.getItem('sc_plans_ts'))||0;
      if(rts>lts&&typeof d.plans==='string'){
        try{
          var rp=JSON.parse(d.plans);
          if(JSON.stringify(rp)!==localStorage.getItem('sc_plans')){
            if(sessionStorage.getItem('sc_sync_reloaded'))return;
            sessionStorage.setItem('sc_sync_reloaded','1');
            localStorage.setItem('sc_plans',JSON.stringify(rp));
            localStorage.setItem('sc_plans_ts',String(rts));
            location.reload();
          }
        }catch(e){}
      }else if(lts>rts){window.__syncPush(localPlans())}
    }).catch(function(){});
  }
  btn=document.getElementById('syncBtn');lab=document.getElementById('syncLab');
  if(!btn)return;
  refresh();
  btn.addEventListener('click',function(){
    if(uid){init().then(function(){U.signOut(auth)});return}
    init().then(function(){
      var p=new U.GoogleAuthProvider();
      return U.signInWithPopup(auth,p);
    }).then(function(){},function(){});
  });
  init().then(function(){
    U.onAuthStateChanged(auth,function(u){
      uid=(u&&!u.isAnonymous)?u.uid:null;
      refresh();
      if(uid)pull();
    });
  }).catch(function(){});
})();
