/* Temple of Art Studio: cookie consent + analytics.
   Analytics and the Meta Pixel load ONLY after the visitor taps Accept.
   Reject, or a browser that sends Global Privacy Control, loads nothing. */
(function(){
var CFG={
  GA_ID:"",          // Google Analytics 4 Measurement ID, like G-XXXXXXXXXX. Empty = off
  META_PIXEL_ID:""   // Meta (Facebook/Instagram) Pixel ID, numbers only. Empty = off
};
if(window.TOA_PREVIEW_GA)CFG.GA_ID=window.TOA_PREVIEW_GA;
var KEY='toa_consent',root=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/consent\.js.*$/,''):'/';
function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function set(v){try{localStorage.setItem(KEY,v)}catch(e){}}
var gpc=navigator.globalPrivacyControl===true;
var wanted=!!(CFG.GA_ID||CFG.META_PIXEL_ID);
function load(){
 if(window.__toaLoaded)return;window.__toaLoaded=true;
 if(CFG.GA_ID){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(CFG.GA_ID);document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());
  gtag('config',CFG.GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false})}
 if(CFG.META_PIXEL_ID){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',CFG.META_PIXEL_ID);fbq('track','PageView')}
}
/* events from the page (booking, chat lead, newsletter) go to whichever tool is on */
window.track=function(ev,data){try{if(window.fbq)fbq('track',ev,data||{});if(window.gtag)gtag('event',ev==='Lead'?'generate_lead':ev==='Schedule'?'schedule':ev==='CompleteRegistration'?'sign_up':ev,data||{})}catch(e){}};
var css='#toa-cc{position:fixed;left:12px;bottom:12px;z-index:60;max-width:380px;width:calc(100% - 24px - 120px);font:14px/1.45 "DM Sans",system-ui,sans-serif;color:#f4f2ff;background:rgba(10,8,30,.94);border:1px solid rgba(54,229,255,.35);border-radius:18px;padding:14px 16px;box-shadow:0 10px 40px rgba(0,0,0,.5),0 0 30px rgba(138,99,255,.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}'+
'#toa-cc p{margin:0 0 10px;color:#c9c4ea}#toa-cc a{color:#36e5ff}#toa-cc .r{display:flex;gap:8px}#toa-cc button{flex:1;min-height:44px;border-radius:999px;font:600 14px "DM Sans",sans-serif;cursor:pointer}'+
'#toa-cc .ok{border:0;color:#07061a;background:linear-gradient(90deg,#8a63ff,#36e5ff)}#toa-cc .no{border:1px solid rgba(255,255,255,.25);color:#fff;background:transparent}'+
'@media(max-width:520px){#toa-cc{width:calc(100% - 24px - 104px)}}';
function banner(){
 if(document.getElementById('toa-cc'))return;
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var b=document.createElement('div');b.id='toa-cc';b.setAttribute('role','dialog');b.setAttribute('aria-label','Cookie choice');
 b.innerHTML='<p>We use analytics cookies to see which pages help visitors, and roughly where they visit from (city or region). Only if you accept. <a href="'+root+'privacy/">Privacy policy</a></p><div class="r"><button type="button" class="no">Reject</button><button type="button" class="ok">Accept</button></div>';
 b.querySelector('.ok').onclick=function(){set('accept');b.remove();load()};
 b.querySelector('.no').onclick=function(){set('reject');b.remove()};
 document.body.appendChild(b);
}
window.toaCookieSettings=function(){
 if(gpc){alertBox();return}
 try{localStorage.removeItem(KEY)}catch(e){}
 if(window.__toaLoaded){/* analytics already loaded this visit: a reload starts clean */set('');location.reload();return}
 banner();
};
function alertBox(){var b=document.getElementById('toa-cc');if(b)b.remove();var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);b=document.createElement('div');b.id='toa-cc';b.innerHTML='<p>Your browser sends a Global Privacy Control signal, so analytics stay off on this site.</p><div class="r"><button type="button" class="no">OK</button></div>';b.querySelector('button').onclick=function(){b.remove()};document.body.appendChild(b)}
function start(){
 document.querySelectorAll('[data-cookie-settings]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();toaCookieSettings()})});
 if(!wanted||gpc)return;
 var c=get();if(c==='accept')load();else if(c!=='reject')banner();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
