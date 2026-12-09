/* Temple of Art Studio: Nova, the AI agent that steps out on the homepage.
   She rises out of a light portal in the bottom-left corner, idles and looks around,
   greets the visitor, and opens a chat panel (same set answers as the demo chat) when tapped.
   Runs only in the visitor's browser: no AI service, no key, no cost. */
(function(){
var IMG='agent-nova.webp',FACE='agent-nova-face.webp';
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var KEY='toa_nova';
function st(){try{return sessionStorage.getItem(KEY)}catch(e){return null}}
function setSt(v){try{sessionStorage.setItem(KEY,v)}catch(e){}}

var css=`
#nova{position:fixed;left:6px;bottom:0;z-index:45;width:var(--nw);height:calc(var(--nw)*2.32);pointer-events:none;--nw:96px}
@media(min-width:700px){#nova{--nw:128px;left:18px}}
#nova .pt{position:absolute;left:50%;bottom:6px;width:150%;height:26px;transform:translateX(-50%) scale(0);border-radius:50%;
 background:radial-gradient(closest-side,rgba(54,229,255,.95),rgba(138,99,255,.55) 55%,transparent);filter:blur(1px);box-shadow:0 0 28px rgba(54,229,255,.6);opacity:0}
#nova .clip{position:absolute;left:-40%;right:-40%;bottom:18px;top:-30px;overflow:hidden;border-radius:0 0 50% 50%/0 0 14px 14px}
#nova .bot{position:absolute;left:50%;bottom:0;width:var(--nw);transform:translate(-50%,110%);touch-action:manipulation;pointer-events:auto;cursor:pointer;border:0;padding:0;background:none;-webkit-tap-highlight-color:transparent}
#nova .bot img{width:100%;height:auto;display:block;transform-origin:50% 100%;filter:drop-shadow(0 10px 18px rgba(0,0,0,.6)) drop-shadow(0 0 16px rgba(255,120,40,.18))}
#nova .bot:focus-visible{outline:2px solid #36e5ff;outline-offset:4px;border-radius:12px}
#nova.idle .bot img{animation:nvBob 3.4s ease-in-out infinite;transform-origin:50% 100%}
@keyframes nvBob{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-7px) rotate(1.2deg)}}
#nova.idle .pt{opacity:.9;transform:translateX(-50%) scale(1);animation:nvPt 3.4s ease-in-out infinite}
@keyframes nvPt{0%,100%{transform:translateX(-50%) scale(1);opacity:.9}50%{transform:translateX(-50%) scale(.85);opacity:.6}}
#nova .bub{position:absolute;left:calc(100% + 4px);bottom:calc(var(--nw)*.9);width:min(250px,calc(100vw - var(--nw) - 40px));pointer-events:auto;
 font:14px/1.45 "DM Sans",system-ui,sans-serif;color:#f4f2ff;background:rgba(10,8,30,.94);border:1px solid rgba(54,229,255,.4);border-radius:16px 16px 16px 4px;
 padding:12px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 24px rgba(54,229,255,.15);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
 opacity:0;transform:translateY(8px) scale(.96);transform-origin:0 100%;transition:opacity .35s,transform .35s;visibility:hidden}
#nova .bub.on{opacity:1;transform:none;visibility:visible}
@media(min-width:700px){#nova .bub{bottom:calc(var(--nw)*.22);width:244px}}
#nova .bub b{display:block;font-family:Syne,sans-serif;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;color:#36e5ff;margin-bottom:4px}
#nova .bub p{margin:0;min-height:2.9em}
#nova .bub .row{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
#nova .bub p{font-size:13.5px}
#nova .bub .row button{min-height:38px;padding:0 12px;white-space:nowrap;border-radius:999px;font:600 13px "DM Sans",sans-serif;cursor:pointer;border:1px solid rgba(54,229,255,.45);background:rgba(54,229,255,.12);color:#fff}
#nova .bub .row button.go{border:0;color:#07061a;background:linear-gradient(90deg,#8a63ff,#36e5ff)}
#nova .bub .mn{position:absolute;top:4px;right:4px;width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:#9d97c4;font-size:18px;line-height:1;cursor:pointer}
#nova-face{position:fixed;left:12px;bottom:12px;z-index:45;width:58px;height:58px;border-radius:50%;padding:0;border:1px solid rgba(54,229,255,.55);background:#0a081e center/cover no-repeat;
 box-shadow:0 0 0 4px rgba(54,229,255,.12),0 8px 24px rgba(0,0,0,.5);cursor:pointer;transform:scale(0);transition:transform .35s cubic-bezier(.2,.9,.3,1.3)}
#nova-face.on{transform:scale(1)}
#nova-face::after{content:"";position:absolute;right:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#3ef08f;box-shadow:0 0 8px #3ef08f;border:2px solid #0a081e}
#nova-panel{position:fixed;z-index:55;left:16px;bottom:16px;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 110px));display:flex;flex-direction:column;
 border-radius:24px;overflow:hidden;background:linear-gradient(165deg,rgba(54,229,255,.12),rgba(138,99,255,.1) 45%,rgba(10,8,30,0)),#0a081e;border:1px solid rgba(54,229,255,.35);
 box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 40px rgba(54,229,255,.15);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
 opacity:0;transform:translateY(20px) scale(.97);transform-origin:0 100%;transition:opacity .3s,transform .3s;visibility:hidden;font-family:"DM Sans",system-ui,sans-serif;color:#f4f2ff}
#nova-panel.on{opacity:1;transform:none;visibility:visible}
@media(max-width:600px){#nova-panel{left:8px;right:8px;bottom:8px;width:auto;height:min(78vh,620px)}}
#nova-panel .hd{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px;border-bottom:1px solid rgba(255,255,255,.09);background:rgba(0,0,0,.25)}
#nova-panel .hd i{width:42px;height:42px;border-radius:50%;background:#0a081e center/cover no-repeat;border:1px solid rgba(54,229,255,.5);flex:none}
#nova-panel .hd b{display:block;font-family:Syne,sans-serif;font-size:1rem}
#nova-panel .hd small{color:#9d97c4;font-size:.75rem}
#nova-panel .hd .x{margin-left:auto;width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:1.3rem;cursor:pointer}
#nova-panel .chips{flex-wrap:wrap;overflow:visible;padding-top:2px}
#nova-panel .chat-log{flex:1;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}
@media(prefers-reduced-motion:reduce){#nova.idle .bot img,#nova.idle .pt{animation:none}#nova .bot{transform:translate(-50%,0)}}
`;

var root,bot,pt,bub,txt,row,face,panel,chat,phase='hidden',bubT,lookT,podOpen=false,gen=0,demoOn=false,started=false;
function h(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}

function build(){
 var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 root=h('div');root.id='nova';
 pt=h('div','pt');
 var clip=h('div','clip');
 bot=h('button','bot');bot.type='button';bot.setAttribute('aria-label','Chat with Nova, our AI agent');
 bot.innerHTML='<img src="'+IMG+'" alt="Nova, the Temple of Art AI agent" width="311" height="720">';
 clip.appendChild(bot);
 bub=h('div','bub');bub.setAttribute('role','status');
 bub.innerHTML='<button type="button" class="mn" aria-label="Hide Nova">&minus;</button><b>Nova · AI agent</b><p></p><div class="row"></div>';
 txt=bub.querySelector('p');row=bub.querySelector('.row');
 root.append(pt,clip,bub);document.body.appendChild(root);
 face=h('button');face.id='nova-face';face.type='button';face.setAttribute('aria-label','Bring Nova back');face.style.backgroundImage='url('+FACE+')';document.body.appendChild(face);
 panel=h('div');panel.id='nova-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Chat with Nova');
 panel.innerHTML='<div class="hd"><i style="background-image:url('+FACE+')"></i><div><b>Nova</b><small>AI agent · demo with set answers</small></div><button type="button" class="x" aria-label="Close chat">&times;</button></div>'+
  '<div class="chat-log" role="log" aria-live="polite"></div><div class="chips"></div><form class="chat-in" autocomplete="off"><input placeholder="Ask Nova anything…" aria-label="Your message" maxlength="400"><button aria-label="Send">↑</button></form>';
 document.body.appendChild(panel);
 bot.onclick=openPanel;
 bub.querySelector('.mn').onclick=minimize;
 face.onclick=function(){setSt('');face.classList.remove('on');rise(true)};
 panel.querySelector('.x').onclick=closePanel;
 // an answer's button that leads elsewhere on the page (booking, prices) closes the panel first
 panel.querySelector('.chat-log').addEventListener('click',function(e){var b=e.target.closest('button');if(b&&!/send/i.test(b.textContent))closePanel(true)},true);
 // step aside while the booking screen is open, come back after
 var pod=document.getElementById('pod');
 if(pod&&window.MutationObserver)new MutationObserver(function(){
  var open=pod.classList.contains('open');
  if(open){podOpen=true;if(phase==='up'||phase==='rising')sink()}
  else if(podOpen){podOpen=false;if(st()!=='min'&&!panel.classList.contains('on'))setTimeout(function(){rise(false)},300)}
 }).observe(pod,{attributes:true,attributeFilter:['class']});
 // the page's own demo chat already does Nova's job: step aside while it is on screen
 var demo=document.querySelector('.chat[aria-label="AI assistant demo"]');
 if(demo&&window.IntersectionObserver)new IntersectionObserver(function(es){
  demoOn=es[es.length-1].isIntersecting;
  if(demoOn){if(phase==='up'||phase==='rising')sink()}
  else if(started&&st()!=='min'&&!panel.classList.contains('on')&&!podIsOpen())rise(false);
 },{threshold:.35}).observe(demo);
 addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('on'))closePanel()});
}

function say(t,btns,ms){
 clearTimeout(bubT);txt.textContent=t;row.innerHTML='';
 (btns||[]).forEach(function(b){var x=h('button',b[2]?'go':'',null);x.type='button';x.textContent=b[0];x.onclick=b[1];row.appendChild(x)});
 bub.classList.add('on');
 if(ms)bubT=setTimeout(function(){bub.classList.remove('on')},ms);
}
function chatBtn(){return['Chat with me',openPanel,1]}
function bookBtn(){return['Book a call',function(){bub.classList.remove('on');if(window.openBooking)openBooking();else location.hash='book'}]}

function rise(greet){
 if(phase==='up'||phase==='rising'||podIsOpen()||demoOn)return;phase='rising';root.style.display='';var g=++gen;
 var B=bot.animate?bot:null;
 if(still||!B){bot.style.transform='translate(-50%,0)';pt.style.opacity=.9;pt.style.transform='translateX(-50%) scale(1)';done();return}
 pt.animate([{transform:'translateX(-50%) scale(0)',opacity:0},{transform:'translateX(-50%) scale(1.25)',opacity:1,offset:.6},{transform:'translateX(-50%) scale(1)',opacity:.9}],{duration:700,easing:'ease-out',fill:'forwards'});
 bot.animate([{transform:'translate(-50%,110%)'},{transform:'translate(-50%,110%)',offset:.25},{transform:'translate(-50%,-14%) rotate(-3deg)',offset:.75},{transform:'translate(-50%,0) rotate(0)'}],{duration:1300,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})
  .finished.then(done,done);
 function done(){if(g!==gen)return;bot.getAnimations().forEach(function(a){a.cancel()});pt.getAnimations().forEach(function(a){a.cancel()});pt.style.opacity='';pt.style.transform='';bot.style.transform='translate(-50%,0)';
  root.classList.add('idle');phase='up';
  if(greet){
   say("Hi! I'm Nova, the AI agent of Temple of Art Studio.",[],0);
   setTimeout(function(){if(phase==='up')say('Tap me to chat. I can answer your questions or book you a free consultation.',[chatBtn(),bookBtn()],11000)},2300);
  }
  look();
 }
}
function look(){
 clearTimeout(lookT);if(still)return;
 lookT=setTimeout(function(){
  if(phase!=='up'||panel.classList.contains('on')){look();return}
  root.classList.remove('idle');
  var a=bot.firstChild.animate([{transform:'none'},{transform:'translateY(-12px) rotate(-4deg)',offset:.3},{transform:'translateY(0) rotate(3deg)',offset:.6},{transform:'translateY(-4px) rotate(0)',offset:.8},{transform:'none'}],{duration:1400,easing:'ease-in-out'});
  a.finished.then(function(){root.classList.add('idle');look()},function(){});
 },9000+Math.random()*5000);
}
function sink(cb){
 if(phase==='hidden'){cb&&cb();return}
 phase='sinking';clearTimeout(lookT);var g=++gen;bot.getAnimations().forEach(function(a){a.cancel()});pt.getAnimations().forEach(function(a){a.cancel()});bot.style.transform='translate(-50%,0)';bub.classList.remove('on');root.classList.remove('idle');
 if(still||!bot.animate){root.style.display='none';bot.style.transform='';phase='hidden';cb&&cb();return}
 bot.animate([{transform:'translate(-50%,0)'},{transform:'translate(-50%,-8%)',offset:.25},{transform:'translate(-50%,110%)'}],{duration:600,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'})
  .finished.then(function(){if(g!==gen)return;root.style.display='none';bot.getAnimations().forEach(function(a){a.cancel()});bot.style.transform='';phase='hidden';cb&&cb()},function(){});
}
function minimize(){setSt('min');sink(function(){face.classList.add('on')})}
function openPanel(){
 bub.classList.remove('on');face.classList.remove('on');
 if(!chat&&window.initChat){chat=initChat(panel.querySelector('.chat-log'),panel.querySelector('.chips'),panel.querySelector('form'),panel.querySelector('input'),
  "Hi, I'm Nova, the AI agent of Temple of Art Studio. Ask me about our services, prices, or how a project works, or tap a question below. I can also book you a free consultation.")}
 sink(function(){panel.classList.add('on');var i=panel.querySelector('input');if(matchMedia('(min-width:700px)').matches)i.focus({preventScroll:true})});
}
function podIsOpen(){var p=document.getElementById('pod');return !!(p&&p.classList.contains('open'))}
function closePanel(away){panel.classList.remove('on');setTimeout(function(){if(!podIsOpen())rise(false)},away?1600:250)}

function start(){
 build();
 var s=st();
 if(s==='min'){root.style.display='none';face.classList.add('on');return}
 root.style.display='none';
 // wait for the cookie banner (if shown) so they never overlap
 (function wait(n){if((document.getElementById('toa-cc')||podIsOpen()||demoOn)&&n<120){setTimeout(function(){wait(n+1)},1000);return}started=true;rise(true)})(0);
}
function go(){setTimeout(start,still?600:4200)}
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
