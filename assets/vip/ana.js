(function(){
'use strict';
var $=function(s,k){return(k||document).querySelector(s)},$$=function(s,k){return[].slice.call((k||document).querySelectorAll(s))};
var az=matchMedia('(prefers-reduced-motion:reduce)').matches,B=document.body;
/* ---- dil ---- */
var dil='tr';try{dil=localStorage.getItem('asLang')||'tr'}catch(e){}
$$('[data-en]').forEach(function(n){n._tr=n.innerHTML;n._en=n.getAttribute('data-en')});
function dilKur(d){dil=d==='en'?'en':'tr';try{localStorage.setItem('asLang',dil)}catch(e){}document.documentElement.lang=dil;
  $$('[data-en]').forEach(function(n){n.innerHTML=dil==='en'?n._en:n._tr});$$('.dil button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.dil===dil)});radyoYaz();kimlikYaz()}
$$('.dil button').forEach(function(b){b.onclick=function(){dilKur(b.dataset.dil)}});
/* ---- menü ---- */
var md=$('.mdugme');function menu(a){B.classList.toggle('menuacik',a);md.setAttribute('aria-expanded',a);B.style.overflow=a?'hidden':''}
md.onclick=function(){menu(!B.classList.contains('menuacik'))};addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
matchMedia('(min-width:1181px)').addEventListener('change',function(){menu(false)});
/* ---- 3B ---- */
var S=null,yuz=null;try{S=window.Aura&&window.Aura($('#sahne'))}catch(e){S=null}
if(S){B.classList.add('canli3b');$$('[data-sekil]').forEach(function(y){S.yer(y,y.dataset.sekil)})}
/* ---- çalar ---- */
var ses=new Audio(),AC=null,an=null,veri=null,calan=null,mini=$('#mini');ses.preload='none';
var parca=$$('.parcalar button').map(function(b){return{d:b.dataset.ses,ad:b.dataset.ad,kim:b.dataset.kim,b:b}});
function bul(d){return parca.filter(function(p){return p.d===d})[0]}
function cal(p){
  if(calan===p){ses.paused?ses.play():ses.pause();return}
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();an=AC.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.8;AC.createMediaElementSource(ses).connect(an);an.connect(AC.destination);veri=new Uint8Array(an.frequencyBinCount)}catch(e){AC=null}}
  if(AC&&AC.state==='suspended')AC.resume();
  calan=p;ses.src='kulis/medya/'+p.d+'.mp3';ses.play().catch(durum);$('strong',mini).textContent=p.ad;$('p span',mini).textContent=p.kim;mini.hidden=false;
  if(window.gtag)gtag('event','sarki_cal',{sarki:p.ad})}
function durum(){var c=!ses.paused;parca.forEach(function(p){p.b.setAttribute('aria-pressed',c&&p===calan)});$('#minical').setAttribute('aria-pressed',c);dinleYaz()}
['play','pause'].forEach(function(o){ses.addEventListener(o,durum)});ses.addEventListener('ended',function(){cal(parca[(parca.indexOf(calan)+1)%parca.length])});
parca.forEach(function(p){p.b.onclick=function(){cal(p)}});$('#minical').onclick=function(){if(calan)cal(calan)};
document.addEventListener('klipac',function(){ses.pause()});
(function(){var h=$('#hepsi'),g=$('#gerisi');h.onclick=function(){g.hidden=false;h.setAttribute('aria-expanded','true');h.parentNode.hidden=true;$('a',g).focus({preventScroll:true})}})();
/* ---- açılış: sanatçılar ---- */
var kisi=$$('#fihrist a'),no=0,SURE=9000,bitis=0,kahr=$('#kahraman'),acik=false,el=false;
function sarkisi(i){var ad=kisi[i].textContent;return parca.filter(function(p){return p.kim===ad})[0]}
function dinleYaz(){var p=sarkisi(no),d=$('#dinle');d.hidden=!p;d.style.display=p?'':'none';if(p){$('#dinlead').textContent=p.ad;d.setAttribute('aria-pressed',calan===p&&!ses.paused);d.setAttribute('aria-label',p.ad)}}
function kimlikYaz(){var a=kisi[no];$('#isim').textContent=a.textContent;$('#isim').href=$('#tani').href=a.getAttribute('href');$('#tur').textContent=a.getAttribute(dil==='en'?'data-en-tur':'data-tr-tur');dinleYaz()}
function goster(i,elle){no=(i+kisi.length)%kisi.length;if(elle)el=true;B.classList.toggle('duruyor',el||az);
  kisi.forEach(function(a,j){j===no?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  var a=kisi[no],o=$('#fihrist');if(o.scrollWidth>o.clientWidth+4)o.scrollTo({left:a.offsetLeft-o.offsetLeft-(innerWidth>900?o.clientWidth*.3:0),behavior:az?'auto':'smooth'});
  B.classList.add('degisiyor');clearTimeout(goster.z);goster.z=setTimeout(function(){kimlikYaz();B.classList.remove('degisiyor')},S&&!az?900:60);
  if(yuz)yuz.degis(a.dataset.yuz);else $('.yedek').src='assets/vip/yuz/'+a.dataset.yuz+'.jpg';
  bitis=performance.now()+SURE;if(S)setTimeout(function(){S.onden(kisi[(no+1)%kisi.length].dataset.yuz)},2600)}
kisi.forEach(function(a,i){a.onclick=function(e){if(i!==no&&!e.ctrlKey&&!e.metaKey){e.preventDefault();goster(i,true)}}});
$('#once').onclick=function(){goster(no-1,true)};$('#sonra').onclick=function(){goster(no+1,true)};
$('#dinle').onclick=function(){var p=sarkisi(no);if(p){el=true;B.classList.add('duruyor');cal(p)}};
addEventListener('keydown',function(e){if(scrollY<innerHeight*.5&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))goster(no+(e.key==='ArrowRight'?1:-1),true)});
var tx=0,ty=0;kahr.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
kahr.addEventListener('touchend',function(e){if(e.target.closest('.fihrist'))return;var d=e.changedTouches[0].clientX-tx,y=e.changedTouches[0].clientY-ty;if(Math.abs(d)>54&&Math.abs(d)>Math.abs(y)*1.6)goster(no+(d<0?1:-1),true)},{passive:true});
/* ---- radyo ---- */
var AD={global:['Global Hits Radio','Global Hits Radio'],turkce:['Türkçe Hits Radyo','Turkish Hits Radio'],latino:['Latino Radio','Latino Radio'],sitemkar:['Sitemhane Radyo','Sitemhane Radio']},radyolar=[{k:'global'},{k:'turkce'},{k:'latino'},{k:'sitemkar'}],kanal='https://www.youtube.com/channel/UCS59J8baS5L0ZgsQilf6nAA/streams';
function radyoYaz(){$('#yayinlar').innerHTML=radyolar.map(function(r){var a=(AD[r.k]||[r.k,r.k])[dil==='en'?1:0],u=/^[\w-]{11}$/.test(r.id||'')?r.id:'';
  return'<a href="'+(u?'https://www.youtube.com/watch?v='+u:kanal)+'" target="_blank" rel="noopener">'+(u?'<img loading="lazy" width="1280" height="720" alt="" src="https://i.ytimg.com/vi/'+u+'/maxresdefault.jpg" data-y="https://i.ytimg.com/vi/'+u+'/hqdefault.jpg">':'')+'<strong>'+a+'</strong><span>'+(dil==='en'?'Listen live':'Canlı dinle')+'</span></a>'}).join('');
  $$('#yayinlar img').forEach(function(m){m.onerror=function(){m.onerror=null;m.src=m.dataset.y}})}
fetch('radyo.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){if(j&&j.radios&&j.radios.length){radyolar=j.radios;radyoYaz()}}).catch(function(){});
/* ---- iki şehrin saati ---- */
function saat(){$$('[data-saat]').forEach(function(n){try{n.textContent=new Intl.DateTimeFormat('tr-TR',{timeZone:n.dataset.saat,hour:'2-digit',minute:'2-digit'}).format(new Date())}catch(e){}})}saat();setInterval(saat,10000);
/* ---- kamera arkası: tutup sürükle ---- */
var se=$('.serit'),bx=0,bs=0,tut=false;se.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;tut=true;bx=e.clientX;bs=se.scrollLeft;se.setPointerCapture(e.pointerId);se.style.scrollSnapType='none'});
se.addEventListener('pointermove',function(e){if(tut)se.scrollLeft=bs-(e.clientX-bx)});['pointerup','pointercancel'].forEach(function(o){se.addEventListener(o,function(){tut=false;se.style.scrollSnapType=''})});
/* ---- döngü ---- */
var eskiY=scrollY;addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-eskiY)>6){B.classList.toggle('kaydi',y>innerHeight*.5);B.classList.toggle('asagi',y>eskiY&&y>innerHeight*.5);eskiY=y}},{passive:true});
var cizgi=$('#minicizgi');
function dongu(ms){requestAnimationFrame(dongu);if(document.hidden){bitis=ms+SURE;return}
  if(acik&&!el&&!az){if(scrollY>innerHeight*.4||B.classList.contains('menuacik'))bitis=ms+SURE;else if(ms>bitis)goster(no+1)}
  if(S){var b=0;if(an&&!ses.paused){an.getByteFrequencyData(veri);for(var i=1;i<9;i++)b+=veri[i];b=Math.max(0,b/2040-.45)*1.6;S.ses(veri,b)}else S.ses(null,0);S.kare(ms)}
  if(ses.duration)cizgi.style.transform='scaleX('+ses.currentTime/ses.duration+')'}
B.style.setProperty('--sure',SURE/1000+'s');dilKur(dil);
if(S&&!az&&scrollY<innerHeight*.3){B.classList.add('acilis');yuz=S.yer($('#yuzyer'),'logo',true);S.onden(kisi[0].dataset.yuz);setTimeout(function(){B.classList.remove('acilis');acik=true;if(yuz.ad()==='logo')goster(0)},4300)}
else{if(S)yuz=S.yer($('#yuzyer'),kisi[0].dataset.yuz,true);acik=true;goster(0)}
requestAnimationFrame(dongu);
})();
