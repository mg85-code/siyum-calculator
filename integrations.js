/* Siyum Calculator - integrations (kept separate so app updates never lose them).
   Anonymous page-view counter -> Firestore pageViews, read by the My Apps Visits page. */
(function(){
  var KEY='AIzaSyBOGMesB7arLJa3SxAsqnMeVs1LjyZmBsI', DB='projects/my-apps-33331/databases/(default)/documents';
  var URL_='https://firestore.googleapis.com/v1/'+DB+':commit?key='+KEY;
  function rid(){return Math.random().toString(36).slice(2)+Date.now().toString(36)}
  function commit(coll,fields){
    return fetch(URL_,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({writes:[{update:{name:DB+'/'+coll+'/'+rid(),fields:fields},updateTransforms:[{fieldPath:'t',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})});
  }
  var S=function(v){return {stringValue:String(v).slice(0,300)}};
  try{var p=location.pathname.replace(/\/index\.html$/,'/')||'/',k='pv:'+p;
    if(!sessionStorage.getItem(k)&&!/localhost|127\.0\.0\.1/.test(location.hostname)){sessionStorage.setItem(k,'1');commit('pageViews',{site:S('siyum-calculator'),path:S(p.slice(0,120))}).catch(function(){})}}catch(e){}
})();
