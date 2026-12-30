/* iç sayfalar: menü, dil eşitleme ve sayfanın tozdan şekli */
(function(){
'use strict';
var $=function(s){return document.querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))},B=document.body;
var md=$('.mdugme');function menu(a){B.classList.toggle('menuacik',a);md.setAttribute('aria-expanded',a);B.style.overflow=a?'hidden':''}
md.onclick=function(){menu(!B.classList.contains('menuacik'))};addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
matchMedia('(min-width:1181px)').addEventListener('change',function(){menu(false)});
var eskiY=0;addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-eskiY)>6){B.classList.toggle('kaydi',y>innerHeight*.5);B.classList.toggle('asagi',y>eskiY&&y>240);eskiY=y}},{passive:true});
$$('.fact b,.fact .n').forEach(function(n){var t=n.textContent.trim();if(/^\d{1,3}(\.\d{3})+$/.test(t))n.setAttribute('data-en',t.split('.').join(','))});
$$('[data-en]').forEach(function(n){n._tr=n.innerHTML;n._en=n.getAttribute('data-en')});
function esitle(){var e=document.documentElement.lang==='en';$$('[data-en]').forEach(function(n){n.innerHTML=e?n._en:n._tr});$$('.dil button').forEach(function(b){b.setAttribute('aria-pressed',b.firstChild.classList.contains('on'))})}
new MutationObserver(esitle).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});esitle();
var S=null;try{S=window.Aura&&window.Aura($('#sahne'))}catch(e){}if(!S)return;B.classList.add('canli3b');
var sekil=B.dataset.sekil,yuzlu=false;
if(B.classList.contains('s-artist')){var a=new URLSearchParams(location.search).get('a')||'askin-ozturk';sekil=/^[a-z-]+$/.test(a)?a:'askin-ozturk';yuzlu=true}else yuzlu=/-/.test(sekil||'');
var k=$('.hero')||$('.ahero');if(k&&sekil){var y=document.createElement('div');y.className='yer'+(yuzlu?' yuzlu':'');k.insertBefore(y,k.firstChild);S.yer(y,sekil,yuzlu)}
(function d(ms){requestAnimationFrame(d);if(ms&&!document.hidden){S.ses(null,0);S.kare(ms)}})();
})();
