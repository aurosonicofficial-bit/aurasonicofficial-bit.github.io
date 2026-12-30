/* Aura: tek bir altın toz bulutu bütün sayfayı dolaşır ve bölümün şeklini alır.
   Portreler: siyah beyaz fotoğraf + derinlik haritası, tozdan doğar ve ışıkla döner. */
(function(){
'use strict';
var T=window.THREE;if(!T)return;
var R0=Math.random,PI=Math.PI;
var ALTIN=[[232,201,106],[201,168,76],[255,238,190],[160,122,46]],GUMUS=[[214,214,220],[160,162,170]];
function sec(l){return l[R0()*l.length|0]}

window.Aura=function(canvas,ay){
ay=ay||{};
var az=matchMedia('(prefers-reduced-motion:reduce)').matches,dar=innerWidth<=900;
var ren=new T.WebGLRenderer({canvas:canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
ren.setClearColor(0x050505,1);
var N=dar?36000:88000,FOV=35,UZ=10,W=1,H=1,F=1,PR=1;
var sahne=new T.Scene(),kam=new T.PerspectiveCamera(FOV,1,.1,60);kam.position.z=UZ;

/* ---------- toz ---------- */
var g=new T.BufferGeometry();
function ozn(ad,n,tur,norm){var a=new T.BufferAttribute(new tur(N*n),n,norm);a.setUsage(T.DynamicDrawUsage);g.setAttribute(ad,a);return a}
var aA=ozn('position',3,Float32Array),aB=ozn('aB',3,Float32Array),cA=ozn('cA',3,Uint8Array,true),cB=ozn('cB',3,Uint8Array,true),tB=ozn('tB',1,Float32Array),aR=ozn('aR',4,Float32Array);
for(var i=0;i<N*4;i++)aR.array[i]=R0();
var spek=new Float32Array(32);
var U={uT:{value:0},uM:{value:1},uYB:{value:new T.Vector3(0,0,1)},uKay:{value:0},uDon:{value:new T.Vector2()},uPx:{value:1},uAl:{value:0},uSes:{value:0},uSp:{value:spek}};
var tozM=new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:[
'attribute vec3 aB,cA,cB;attribute float tB;attribute vec4 aR;',
'uniform float uT,uM,uKay,uPx,uSes;uniform vec3 uYB;uniform vec2 uDon;uniform float uSp[32];varying vec3 vC;varying float vA;',
'vec3 don(vec3 p){float c=cos(uDon.x),s=sin(uDon.x);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);c=cos(uDon.y);s=sin(uDon.y);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}',
'void main(){',
' float t=clamp((uM-aR.x*.5)/.5,0.,1.);t=t*t*(3.-2.*t);float so=1.;',
' vec3 b=aB;',
' if(tB>2.5){vec3 q=don(vec3(b.x-(b.x<0.?-.6:.62),0.,b.z));so=smoothstep(.03,.1,q.z);}',
' else if(tB>1.5){float r=length(b.xz),a=mod(r-.1+uT*.09,.95);b.xz=b.xz/max(r,.001)*(.1+a);so=(1.-a/.95)*smoothstep(0.,.12,a);}',
' else if(tB>.5){int k=int(clamp(abs(b.x)*13.,0.,31.));float e=exp(-b.z*b.z*2.2);b.y+=.07*sin(b.x*4.+uT*.9+b.z*2.)+.05*sin(b.x*9.-uT*1.3+b.z*5.)+uSp[k]*.62*e;so=.45+.9*uSp[k]*e+.35*e;}',
' b=don(b)*uYB.z;b.xy+=uYB.xy;',
' vec3 a=position;a.y+=uKay;',
' vec3 p=mix(a,b,t);float h=sin(3.14159*t);vec3 q=p*.75+aR.yzw*6.283;',
' p+=h*vec3(sin(q.y*1.7+uT*.5),cos(q.z*1.4+uT*.4)+.35,sin(q.x*1.9+uT*.3)*1.4)*(.18+aR.w*.95);',
' p+=.012*vec3(sin(uT*.8+aR.y*40.),cos(uT*.7+aR.z*40.),sin(uT*.6+aR.w*40.));',
' p.z+=uSes*aR.y*aR.y*.55;',
' vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;',
' float bo=.7+aR.z*aR.z*aR.z*2.6;gl_PointSize=max(1.,uPx*bo*(10./-m.z));',
' vC=mix(cA,cB,t)*(1.+h*.35);vA=mix(1.,so,t)*(.55+.45*sin(uT*(1.+aR.w*2.)+aR.y*50.))/max(1.,bo*.75);',
'}'].join('\n'),
fragmentShader:'uniform float uAl;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d);gl_FragColor=vec4(vC*vA*a*uAl,1.);}'});
var toz=new T.Points(g,tozM);toz.frustumCulled=false;toz.renderOrder=2;sahne.add(toz);

/* ---------- portre ---------- */
var P={uF:{value:null},uD:{value:null},uAc:{value:0},uIs:{value:new T.Vector2(.5,.4)},uDe:{value:.46},uTx:{value:new T.Vector2(.003,.003)},uT:U.uT,uSes:U.uSes,uKe:{value:new T.Vector4(.14,.14,.02,.24)}};
var porM=new T.ShaderMaterial({uniforms:P,transparent:true,depthTest:true,depthWrite:true,blending:T.AdditiveBlending,
vertexShader:'uniform sampler2D uD;uniform float uDe;varying vec2 vU;void main(){vU=uv;vec3 p=position;p.z+=(texture2D(uD,uv).r-.5)*uDe;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:[
'uniform sampler2D uF,uD;uniform float uAc,uT,uSes;uniform vec2 uIs,uTx;uniform vec4 uKe;varying vec2 vU;',
'float r2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
'float gu(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+vec2(1,0)),f.x),mix(r2(i+vec2(0,1)),r2(i+vec2(1,1)),f.x),f.y);}',
'void main(){float l=texture2D(uF,vU).r;',
' float dx=texture2D(uD,vU+vec2(uTx.x,0.)).r-texture2D(uD,vU-vec2(uTx.x,0.)).r,dy=texture2D(uD,vU+vec2(0.,uTx.y)).r-texture2D(uD,vU-vec2(0.,uTx.y)).r;',
' vec3 n=normalize(vec3(-dx*9.,-dy*9.,1.)),k=normalize(vec3(uIs-vU,.42));',
' float di=max(dot(n,k),0.),ya=1.-smoothstep(.0,.95,distance(uIs,vU));',
' vec3 c=vec3(l)*(.74+.34*di*ya);',
' float ke=pow(clamp(1.-n.z,0.,1.),.8)*max(dot(n,k),0.);',
' c+=vec3(.93,.74,.33)*(l*l*pow(di,3.)*ya*(.34+uSes*.8)+ke*ya*(.12+l)*.75);',
' float ne=gu(vU*7.)*.65+gu(vU*23.)*.35,e=uAc*1.36-.18,a=smoothstep(ne-.09,ne+.09,e);',
' c=c*a+vec3(1.,.78,.32)*a*(1.-a)*(.35+l*2.6);',
' c+=(r2(vU*913.+fract(uT))-.5)*.035*a*(l+.12);',
' float s=smoothstep(0.,uKe.x,vU.x)*smoothstep(0.,uKe.y,1.-vU.x)*smoothstep(0.,uKe.z,1.-vU.y)*smoothstep(0.,uKe.w,vU.y);',
' gl_FragColor=vec4(c*s,1.);}'].join('\n')});
var por=new T.Mesh(new T.PlaneGeometry(1,2,dar?90:170,dar?90:170),porM);por.visible=false;por.renderOrder=1;sahne.add(por);

function boy(){W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;PR=Math.min(devicePixelRatio||1,innerWidth<=900?1.6:1.75);
  ren.setPixelRatio(PR);ren.setSize(W,H,false);kam.aspect=W/H;kam.updateProjectionMatrix();F=2*Math.tan(FOV*PI/360)*UZ/H;U.uPx.value=PR*(innerWidth<=900?1.35:1.55)*Math.max(.8,Math.min(1.35,H/850))}
addEventListener('resize',boy);boy();

/* ---------- şekiller: hepsi yaklaşık [-1,1] yüksekliğinde ---------- */
function bos(){return{p:new Float32Array(N*3),c:new Uint8Array(N*3),t:new Float32Array(N),oran:1,al:1}}
function yaz(s,i,x,y,z,r,k,t){s.p[i*3]=x;s.p[i*3+1]=y;s.p[i*3+2]=z;k=k||1;s.c[i*3]=Math.min(255,r[0]*k);s.c[i*3+1]=Math.min(255,r[1]*k);s.c[i*3+2]=Math.min(255,r[2]*k);if(t)s.t[i]=t}
/* parça listesi: [ağırlık, fonksiyon] */
function cizim(l){var s=bos(),top=0,i=0;l.forEach(function(q){top+=q[0]});l.forEach(function(q,j){var n=j===l.length-1?N-i:Math.min(N-i,Math.round(N*q[0]/top));while(n-->0){var v=q[1]();yaz(s,i++,v[0],v[1],v[2],v[3]||sec(ALTIN),v[4]||1,v[5])}});return s}
function T3(ox,oz){
  var l=[];
  function cz(a,b,w,k){var d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);l.push([d*(w||1),function(){var u=R0(),e=.0035;return[ox+a[0]+(b[0]-a[0])*u+(R0()-.5)*e,a[1]+(b[1]-a[1])*u+(R0()-.5)*e,oz+a[2]+(b[2]-a[2])*u+(R0()-.5)*e,k]}])}
  function kare(h1,y1,h2,y2,w){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q,i,Q){var n=Q[(i+1)%4];cz([q[0]*h1,y1,q[1]*h1],[q[0]*h2,y2,q[1]*h2],w||2);cz([q[0]*h1,y1,q[1]*h1],[n[0]*h1,y1,n[1]*h1],w||1.4);cz([q[0]*h2,y2,q[1]*h2],[n[0]*h2,y2,n[1]*h2],w||1.4)})}
  function dik(h,y1,y2,n,w){for(var f=0;f<4;f++)for(var i=1;i<n;i++){var u=-h+2*h*i/n,a=f*PI/2,c=Math.cos(a),s=Math.sin(a);cz([c*h-s*u,y1,s*h+c*u],[c*h-s*u,y2,s*h+c*u],w||.6)}}
  function yat(h,ys,w){ys.forEach(function(y){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q,i,Q){var n=Q[(i+1)%4];cz([q[0]*h,y,q[1]*h],[n[0]*h,y,n[1]*h],w||.8)})})}
  function hal(r,y,w,cx,cz2,n){cx=cx||0;cz2=cz2||0;l.push([2*PI*r*(w||1),function(){var a=R0()*2*PI;if(n){var k=PI/n,m=((a%(2*k))+2*k)%(2*k)-k,q=Math.cos(k)/Math.cos(m);return[ox+cx+Math.cos(a)*r*q,y+(R0()-.5)*.004,oz+cz2+Math.sin(a)*r*q]}return[ox+cx+Math.cos(a)*r,y+(R0()-.5)*.004,oz+cz2+Math.sin(a)*r]}])}
  function kubbe(r,y,h,w,cx,cz2,us){cx=cx||0;cz2=cz2||0;l.push([r*h*(w||14),function(){var v=R0(),a=Math.floor(R0()*16)/16*2*PI,q;if(R0()<.35){a=R0()*2*PI}q=Math.pow(Math.max(0,1-Math.pow(v,us||2)),.5);return[ox+cx+Math.cos(a)*r*q,y+v*h,oz+cz2+Math.sin(a)*r*q]}])}
  function saat(h,y,r,zt,w){for(var f=0;f<4;f++)(function(f){
    var a=f*PI/2,c=Math.cos(a),s=Math.sin(a),e=h+.006;function yer(u,v){return[ox+c*e-s*u,y+v,oz+s*e+c*u]}
    l.push([w*.62,function(){var b=R0()*2*PI,q=R0()<.7?r:r*.9,z=yer(-Math.cos(b)*q,Math.sin(b)*q);return[z[0],z[1],z[2],[255,240,200],1.1,3]}]);
    l.push([w*.3,function(){var b=(R0()*12|0)*PI/6,q=r*(.74+R0()*.13),z=yer(-Math.sin(b)*q,Math.cos(b)*q);return[z[0],z[1],z[2],[255,240,200],1.1,3]}]);
    l.push([w*.34,function(){var dk=R0()<.6,b=dk?zt[1]*PI/30:(zt[0]%12+zt[1]/60)*PI/6,q=R0()*r*(dk?.82:.54),z=yer(-Math.sin(b)*q,Math.cos(b)*q);return[z[0],z[1],z[2],[255,250,235],1.4,3]}]);
    l.push([w*.25,function(){var b=R0()*2*PI,q=Math.sqrt(R0())*r*.9,z=yer(-Math.cos(b)*q,Math.sin(b)*q);return[z[0],z[1],z[2],[190,150,60],.5,3]}])})(f)}
  function kemer(R,a,y1,y2,w,r){var c=Math.cos(a),s=Math.sin(a);l.push([(w||1)*(y2-y1+r*3)*1.6,function(){var u,v,q=R0();if(q<.55){u=(R0()<.5?-1:1)*r;v=y1+R0()*(y2-y1)}else{var b=-.25+R0()*(PI+.5);u=Math.cos(b)*r*1.12;v=y2+Math.sin(b)*r*1.2}return[ox+c*R-s*u,v,oz+s*R+c*u]}])}
  return{l:l,cz:cz,kare:kare,dik:dik,yat:yat,hal:hal,kubbe:kubbe,saat:saat,kemer:kemer}
}
function saatler(){function al(z){var p=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date());return[+p.find(function(q){return q.type==='hour'}).value,+p.find(function(q){return q.type==='minute'}).value]}
  try{return[al('Europe/London'),al('Europe/Istanbul')]}catch(e){return[[10,10],[13,10]]}}
var SEKIL={
 kuleler:function(){
  var z=saatler(),b=T3(-.6,0),k=T3(.62,0),y;
  /* Londra */
  b.kare(.15,-1,.135,-.94,1.6);b.kare(.125,-.94,.125,.27,2.6);b.dik(.125,-.94,.27,6,.62);for(y=-.8;y<.25;y+=.135)b.yat(.127,[y,y+.02],.62);
  b.kare(.15,.27,.15,.56,2.4);b.yat(.155,[.29,.54],1);b.saat(.15,.415,.115,z[0],1.25);
  b.kare(.13,.56,.13,.68,2);b.dik(.13,.57,.67,7,1);b.kare(.142,.68,.06,.83,2.2);b.dik(.1,.7,.79,4,.4);b.kare(.055,.83,.055,.89,1.8);b.dik(.055,.83,.89,3,1);b.kare(.062,.89,.004,1.06,2.2);b.cz([0,1.05,0],[0,1.16,0],3);
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){b.cz([q[0]*.14,.56,q[1]*.14],[q[0]*.14,.74,q[1]*.14],2.4)});
  /* İzmir */
  [[.44,-1],[.41,-.975],[.38,-.95]].forEach(function(q){k.hal(q[0],q[1],1.5,0,0,8)});
  [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(q){var cx=q[0]*.235,c2=q[1]*.235;for(var i=0;i<6;i++){var a=i*PI/3;k.cz([cx+Math.cos(a)*.085,-.95,c2+Math.sin(a)*.085],[cx+Math.cos(a)*.085,-.62,c2+Math.sin(a)*.085],1.1)}k.hal(.1,-.62,1.5,cx,c2);k.hal(.1,-.6,1.2,cx,c2);k.hal(.09,-.94,1.2,cx,c2);k.kubbe(.092,-.6,.13,34,cx,c2,2.4);k.cz([cx,-.47,c2],[cx,-.41,c2],1.6)});
  var i,a;for(i=0;i<8;i++){a=i*PI/4+PI/8;k.cz([Math.cos(a)*.18,-.95,Math.sin(a)*.18],[Math.cos(a)*.165,-.34,Math.sin(a)*.165],1.6);k.kemer(.16,i*PI/4,-.93,-.6,.9,.045);k.kemer(.155,i*PI/4,-.5,-.42,.7,.026);k.cz([Math.cos(a)*.135,-.29,Math.sin(a)*.135],[Math.cos(a)*.125,.06,Math.sin(a)*.125],1.6);k.kemer(.122,i*PI/4,-.26,-.08,1,.033);k.cz([Math.cos(a)*.1,.38,Math.sin(a)*.1],[Math.cos(a)*.095,.52,Math.sin(a)*.095],1.5);k.kemer(.092,i*PI/4,.4,.46,.8,.022)}
  [[.185,-.35],[.215,-.32],[.215,-.29],[.14,.05],[.17,.07],[.17,.09]].forEach(function(q){k.hal(q[0],q[1],1.5,0,0,8)});
  k.kare(.115,.1,.115,.35,2.2);k.saat(.115,.225,.088,z[1],1.1);k.yat(.13,[.36,.38],1.2);k.hal(.115,.52,1.5);k.hal(.115,.54,1.2);k.kubbe(.108,.54,.17,34,0,0,2.6);k.cz([0,.7,0],[0,.8,0],2.4);k.hal(.018,.82,3);
  /* iki şehir arasındaki ses */
  var yay=[1.5,function(){var u=R0(),ge=Math.sin(u*PI),dk=(R0()*3|0)-1;return[-.6+1.22*u,.86+(-.86+.86)*u+ge*.36-u*.05+dk*.045*ge*Math.sin(u*46)*.9,dk*.02+.0*ge,[255,236,180],1]}];
  /* zemin: su yansıması gibi seyrek çizgiler */
  var zem=[1.6,function(){var q=R0(),x=(R0()*2-1)*1.25,z2=(R0()*2-1)*.7;return[x,-1.02-q*.0,z2+Math.sin(x*9)*.02,[150,116,48],.55]}];
  var s=cizim(b.l.concat(k.l,[yay,zem]));s.oran=1.22;s.salin=.42;return s},
 parmak:function(){
  var s=bos(),i=0;function gu(x,y){return Math.sin(x*3.1+1.3)*Math.sin(y*2.7+.4)*.5+Math.sin(x*6.3+y*4.1)*.25}
  while(i<N){var x=(R0()*2-1)*.76,y=R0()*2-1,e=(x/.74)*(x/.74)+y*y;if(e>1)continue;
    var cx=x-.03,cy=y-.12,r;if(cy>0)r=Math.hypot(cx*1.22,cy*.98);else r=Math.hypot(cx*1.22,cy*.72)-cy*.05+cx*cx*.3*-cy;
    var f=r*112+Math.atan2(cy,cx)*1+gu(x*1.5+.7,y*1.5)*6.5+Math.sin(cy*5-cx*3)*1.6;if(Math.cos(f)<.36+R0()*.5)continue;
    if(gu(x*7+3,y*8)+gu(y*13,x*11)>.62||e>.86&&R0()<(e-.86)*6)continue;
    yaz(s,i++,x+(R0()-.5)*.003,y,.34*Math.sqrt(1-e*.92)-.18,R0()<.82?sec(ALTIN):sec(GUMUS),.95)}
  s.oran=.76;s.salin=.34;return s},
 mikrofon:function(){
  var l=[],A=.37,B=.5,C=.27,Y=.42;
  function yuz(f,w,k){l.push([w,function(){for(var n=0;n<90;n++){var a=R0()*2*PI,b=Math.acos(2*R0()-1),x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a),m=Math.pow(Math.pow(Math.abs(x/A),3.4)+Math.pow(Math.abs(y/B),3.4)+Math.pow(Math.abs(z/C),3.4),-1/3.4);x*=m;y*=m;z*=m;if(f(x,y,z))return[x,Y+y,z,k&&sec(k)||sec(ALTIN),1]}return[0,Y,0,ALTIN[0],0]}])}
  yuz(function(x,y,z){return Math.abs(Math.sin(x*PI*15))>.86&&Math.abs(z)>.05&&Math.abs(y)>.055},46);
  yuz(function(x,y,z){return Math.abs(z)<.02||Math.abs(Math.abs(z)-.05)<.005},14,[[255,240,200],[232,201,106]]);
  yuz(function(x,y,z){return Math.abs(Math.abs(y)-.055)<.008||Math.abs(y)<.05&&R0()<.12},12,[[255,240,200],[232,201,106]]);
  yuz(function(x,y,z){return Math.abs(z)>.05&&Math.abs(Math.sin(y*PI*30))>.985},7);
  function sil(r,y1,y2,w,n){l.push([w,function(){var a=R0()*2*PI,y=y1+R0()*(y2-y1);if(n&&R0()<.6)y=y1+Math.floor(R0()*n)/n*(y2-y1);return[Math.cos(a)*r,y,Math.sin(a)*r]}])}
  sil(.085,-.16,-.06,3,5);sil(.06,-.26,-.16,2,4);sil(.03,-.95,-.26,6,14);
  [.36,.33,.2,.08].forEach(function(r,i){l.push([r*8,function(){var a=R0()*2*PI;return[Math.cos(a)*r,-1+i*.018,Math.sin(a)*r]}])});
  l.push([3,function(){var a=R0()*2*PI,r=Math.sqrt(R0())*.36;return[Math.cos(a)*r,-1+(.36-r)*.15,Math.sin(a)*r,[160,122,46],.7]}]);
  var s=cizim(l);s.oran=.55;s.salin=.75;return s},
 yayin:function(){
  var k=T3(0,0),i,y,n=11;function r(y){return .27-.245*((y+1)/1.55)}
  for(i=0;i<3;i++){var a=i*2*PI/3+.5,b=(i+1)*2*PI/3+.5;k.cz([Math.cos(a)*r(-1),-1,Math.sin(a)*r(-1)],[Math.cos(a)*r(.55),.55,Math.sin(a)*r(.55)],3);
   for(y=0;y<n;y++){var y1=-1+1.55*(1-Math.pow(1-y/n,1.25)),y2=-1+1.55*(1-Math.pow(1-(y+1)/n,1.25)),A=r(y1),B=r(y2);k.cz([Math.cos(a)*A,y1,Math.sin(a)*A],[Math.cos(b)*A,y1,Math.sin(b)*A],1.3);k.cz([Math.cos(a)*A,y1,Math.sin(a)*A],[Math.cos(b)*B,y2,Math.sin(b)*B],1.1);k.cz([Math.cos(b)*A,y1,Math.sin(b)*A],[Math.cos(a)*B,y2,Math.sin(a)*B],1.1)}}
  k.cz([0,.55,0],[0,.82,0],5);
  var ha=[24,function(){var a=R0()*2*PI,j=(R0()*6|0)/6*.95+.1,q=j+(R0()-.5)*.012;return[Math.cos(a)*q,.62+(R0()-.5)*.008,Math.sin(a)*q,R0()<.75?sec(ALTIN):[255,240,200],1.25,2]}];
  var s=cizim(k.l.concat([ha]));s.oran=1.05;s.salin=.3;s.egim=.3;return s},
 dalga:function(){var s=bos();for(var i=0;i<N;i++){var c=R0()<.5?(R0()*70|0)/70*2-1:R0()*2-1;yaz(s,i,(R0()*2-1)*2.4,-.1,c*1.05,sec(ALTIN),.9,1)}s.oran=2.2;s.egim=.34;s.salin=.06;return s},
 serpinti:function(){var s=bos(),o=Math.max(1,W/H);for(var i=0;i<N;i++)yaz(s,i,(R0()*2-1)*1.5*o,(R0()*2-1)*1.4,(R0()*2-1)*1.6,sec(ALTIN),.9);s.oran=o;s.al=.3;s.salin=.05;return s}
};
var depo={},bekle={},Yu=new T.TextureLoader(),kok=ay.kok||'assets/vip/';
function resim(u){return new Promise(function(ok,no){var m=new Image();m.onload=function(){ok(m)};m.onerror=no;m.src=u})}
function piksel(m,h){var c=document.createElement('canvas');c.height=h;c.width=Math.round(m.naturalWidth*h/m.naturalHeight);var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,c.width,h);return{w:c.width,h:h,d:x.getImageData(0,0,c.width,h).data}}
function doku(m){var t=new T.Texture(m);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
function hazirla(ad){
  if(depo[ad]&&!(ad==='kuleler'&&Date.now()-depo[ad].an>50000))return Promise.resolve(depo[ad]);
  if(SEKIL[ad]){var s=SEKIL[ad]();s.an=Date.now();return Promise.resolve(depo[ad]=s)}
  if(bekle[ad])return bekle[ad];
  if(ad==='logo')return bekle[ad]=resim(kok+'logo.png').then(function(m){
    var q=piksel(m,300),s=bos(),o=q.w/q.h,i=0,n=0;while(i<N&&n++<N*60){var u=R0()*q.w|0,v=R0()*q.h|0,k=(v*q.w+u)*4,a=q.d[k+3]/255,L=(q.d[k]+q.d[k+1]+q.d[k+2])/765;if(a<.4||R0()>.12+L*1.2)continue;
      yaz(s,i++,((u+R0())/q.w*2-1)*o,1-(v+R0())/q.h*2,(R0()-.5)*.12,L>.8&&R0()<.16?[255,240,200]:[158+L*92,112+L*84,28+L*48],1.3)}s.oran=o;s.salin=.22;return depo[ad]=s});
  return bekle[ad]=Promise.all([resim(kok+'yuz/'+ad+'.jpg'),resim(kok+'yuz/'+ad+'-d.jpg')]).then(function(r){
    var o=r[0].naturalWidth/r[0].naturalHeight,q=piksel(r[0],420),d=piksel(r[1],420),s=bos(),i=0,n=0;
    while(i<N&&n++<N*50){var u=R0()*q.w|0,v=R0()*q.h|0,L=q.d[(v*q.w+u)*4]/255,x=u/q.w,y=v/q.h,e=Math.min(1,x/.14)*Math.min(1,(1-x)/.14)*Math.min(1,(1-y)/.24);if(R0()>Math.pow(L,1.15)*1.5*e+.004)continue;
      var z=d.d[(v*d.w+Math.min(u,d.w-1))*4]/255;yaz(s,i++,((u+R0())/q.w*2-1)*o,1-(v+R0())/q.h*2,(z-.5)*.46,R0()<.72?sec(ALTIN):sec(GUMUS),.45+L*.75)}
    s.oran=o;s.yuz=true;s.f=doku(r[0]);s.d=doku(r[1]);s.salin=.07;return depo[ad]=s})
}

/* ---------- akış ---------- */
var yerler=[],etkin=null,simdi=null,sayac=0,zaman=0,son=0,kayY=0,al=0,fare={x:0,y:0,hx:0,hy:0,v:0},HIZ=az?50:1/1.9,isik={x:.8,y:.75};
addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;fare.hx=e.clientX/innerWidth*2-1;fare.hy=e.clientY/innerHeight*2-1;fare.v=1},{passive:true});
var tam={el:null,ad:'serpinti'};
function olc(y,s){
  if(!y.el)return{x:0,y:0,s:H/2*F};
  var r=y.el.getBoundingClientRect();if(y.kapla&&!s.yuz){var u=Math.min(W*.36/s.oran,H*.27);return{x:0,y:-(r.top+H*(W<=900?.36:.4)-H/2)*F,s:u*F}}var h=r.height/2,w=r.width/2;var o=y.kapla?h:Math.min(h,w/s.oran);
  if(y.kapla&&innerWidth<=900)o=Math.max(o*.0+Math.min(h,w/s.oran*1.35),w/s.oran);
  return{x:(r.left+w-W/2)*F,y:-(r.top+(y.kapla&&innerWidth<=900?o:h)-H/2)*F,s:o*F}}
function don(s){var a=az?0:Math.sin(zaman*.32)*(s.salin||0);return[a+(az?0:fare.x*(s.yuz?.13:.22)),(s.egim||0)+(az?0:fare.y*(s.yuz?.06:.1))]}
function dondur(){ /* şu anki görünümü A'ya yaz: yarıda kesilen geçiş zıplamaz */
  if(!simdi){for(var j=0;j<N;j++){aA.array[j*3]=(R0()*2-1)*7;aA.array[j*3+1]=(R0()*2-1)*4.5;aA.array[j*3+2]=(R0()*2-1)*4;cA.array[j*3]=201;cA.array[j*3+1]=168;cA.array[j*3+2]=76}kayY=scrollY;aA.needsUpdate=cA.needsUpdate=true;return}
  var y=U.uYB.value,cy=Math.cos(U.uDon.value.x),sy=Math.sin(U.uDon.value.x),cx=Math.cos(U.uDon.value.y),sx=Math.sin(U.uDon.value.y),M=U.uM.value,k=U.uKay.value,a=aA.array,b=aB.array,ca=cA.array,cb=cB.array,r=aR.array;
  for(var i=0;i<N;i++){var t=Math.min(1,Math.max(0,(M-r[i*4]*.5)/.5));t=t*t*(3-2*t);var i3=i*3,X=b[i3],Y=b[i3+1],Z=b[i3+2],x1=cy*X+sy*Z,z1=cy*Z-sy*X,y2=cx*Y-sx*z1,z2=sx*Y+cx*z1;
    a[i3]+=(x1*y.z+y.x-a[i3])*t;a[i3+1]=(a[i3+1]+k)*(1-t)+(y2*y.z+y.y)*t;a[i3+2]+=(z2*y.z-a[i3+2])*t;
    ca[i3]+=(cb[i3]-ca[i3])*t;ca[i3+1]+=(cb[i3+1]-ca[i3+1])*t;ca[i3+2]+=(cb[i3+2]-ca[i3+2])*t}
  kayY=scrollY;aA.needsUpdate=cA.needsUpdate=true}
function gec(y){
  var no=++sayac,ad=y.ad;etkin=y;
  hazirla(ad).then(function(s){if(no!==sayac)return;dondur();aB.array.set(s.p);cB.array.set(s.c);tB.array.set(s.t);aB.needsUpdate=cB.needsUpdate=tB.needsUpdate=true;
    U.uM.value=0;U.uKay.value=0;simdi=s;s.gor=0;if(ay.gecis)ay.gecis(ad)},function(){})}
function secim(){var o=H/2,en=null,ep=1e9;yerler.forEach(function(y){var r=y.el.getBoundingClientRect(),gor=Math.min(H,r.bottom)-Math.max(0,r.top);if(gor<Math.min(r.height,H)*.3)return;var u=Math.abs((r.top+r.bottom)/2-o)-(y===etkin?H*.12:0);if(u<ep){ep=u;en=y}});en=en||tam;if(en!==etkin)gec(en)}

return{
  yer:function(el,ad,kapla){var y={el:el,ad:ad,kapla:!!kapla};yerler.push(y);return{degis:function(a){if(y.ad===a)return;y.ad=a;if(etkin===y)gec(y)},ad:function(){return y.ad}}},
  onden:function(ad){hazirla(ad).catch(function(){})},
  ses:function(v,b){for(var i=0;i<32;i++){var h=v?v[Math.min(v.length-1,2+i*3)]/255:0;h=h*h;spek[i]+=(h-spek[i])*(h>spek[i]?.5:.12)}U.uSes.value+=((b||0)-U.uSes.value)*.25},
  kare:function(ms){
    var dt=Math.min(.05,(ms-son)/1000||.016);son=ms;zaman+=dt;U.uT.value=zaman;secim();if(!simdi)return;
    fare.x+=(fare.hx-fare.x)*.05;fare.y+=(fare.hy-fare.y)*.05;
    U.uM.value=Math.min(1,U.uM.value+dt*HIZ);U.uKay.value=(scrollY-kayY)*F;
    var o=olc(etkin,simdi),d=don(simdi);U.uYB.value.set(o.x,o.y,o.s);U.uDon.value.set(d[0],d[1]);
    var m=U.uM.value,s=simdi;
    if(s.yuz){s.gor=az?1:Math.min(1,s.gor+(m>.72?dt/1.25:0))}
    /* portre: yeni yüz tozdan doğar, eskisi hemen toza döner */
    if(s.yuz&&(por.userData.s===s||P.uAc.value<=.02)){if(por.userData.s!==s){por.userData.s=s;P.uF.value=s.f;P.uD.value=s.d;P.uAc.value=0}P.uAc.value=Math.max(P.uAc.value>s.gor?P.uAc.value-dt*2.4:0,s.gor)}
    else P.uAc.value=Math.max(0,P.uAc.value-dt*(az?60:2.4));
    por.visible=P.uAc.value>.001&&!!P.uF.value;
    if(por.visible){var ps=por.userData.s;if(ps===s){por.position.set(o.x,o.y,0);por.scale.set(ps.oran*2*o.s,o.s,o.s);por.rotation.set(d[1],d[0],0);por.userData.y=o.y;por.userData.k=scrollY}else por.position.y=por.userData.y+(scrollY-por.userData.k)*F
      var ix=fare.v?(fare.x*.5+.5):.5+.42*Math.sin(zaman*.45),iy=fare.v?(.5-fare.y*.5):.62+.2*Math.sin(zaman*.3);isik.x+=(ix-isik.x)*.06;isik.y+=(iy-isik.y)*.06;P.uIs.value.set(isik.x,isik.y)}
    var ha=(s.al||1)*(s.yuz?1-.86*s.gor:1);al+=(ha-al)*Math.min(1,dt*(az?99:4));U.uAl.value=al;toz.visible=!(az&&s.yuz);
    ren.render(sahne,kam)}
}};
})();
