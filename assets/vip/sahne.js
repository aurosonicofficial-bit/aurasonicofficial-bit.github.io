/* Aura Sonic 3B sahne: pikap (açılış) ve plak vitrini. Bağımlılık: three.min.js */
(function(){
'use strict';
var T=window.THREE; if(!T){window.Sahne=null;return}
var az=matchMedia('(prefers-reduced-motion:reduce)').matches;

function kur(canvas){
  var R;
  try{R=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
  R.outputColorSpace=T.SRGBColorSpace; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.05;
  R.setClearColor(0,0); R.setScissorTest(true);
  var kucuk=innerWidth<900, W=0,H=0;
  function boy(){W=canvas.clientWidth;H=canvas.clientHeight;kucuk=innerWidth<=900;R.setPixelRatio(Math.min(devicePixelRatio||1,kucuk?1.6:1.75));R.setSize(W,H,false)}
  boy(); addEventListener('resize',boy);
  var yukle=new T.TextureLoader(), dokular={};
  function doku(u){if(!dokular[u]){var t=dokular[u]=yukle.load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8}return dokular[u]}

  /* yansıma ortamı: birkaç softbox'lı karanlık stüdyo */
  function ortam(){
    var s=new T.Scene(),k=function(r,x,y,z,w,h){var m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(r,r,r),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
    k(9,-5,5,-4,1.2,7);k(6,6,4,2,.9,6);k(3,0,8,1,6,1);k(1.2,0,2,9,8,1.5);
    var p=new T.PMREMGenerator(R),e=p.fromScene(s,.02).texture;p.dispose();return e
  }
  var cevre=ortam();

  /* spektrum dokusu: her oluk halkası bir frekans */
  var spek=new Uint8Array(64*4),spekT=new T.DataTexture(spek,64,1);spekT.magFilter=T.LinearFilter;spekT.needsUpdate=true;

  var renk={a:new T.Color('#ff9a3d'),b:new T.Color('#2d5bff'),o:new T.Color('#070a20')},hedef={a:renk.a.clone(),b:renk.b.clone(),o:renk.o.clone()};

  var plakVS='varying vec3 vP;varying vec3 vW;varying vec3 vN;varying vec3 vT;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));vT=mat3(modelMatrix)*vec3(-position.y,position.x,0.);gl_Position=projectionMatrix*viewMatrix*w;}';
  var plakFS=[
  'uniform vec3 uL[3];uniform vec3 uC[3];uniform sampler2D uS;uniform float uCal;uniform sampler2D uK1;uniform sampler2D uK2;uniform float uKar;uniform float uYan;uniform vec4 uYer;uniform float uZ;',
  'varying vec3 vP;varying vec3 vW;varying vec3 vN;varying vec3 vT;',
  'float h(float x){return fract(sin(x*127.1)*43758.5453);}',
  'float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}',
  'vec3 kap(vec2 u){vec3 c=mix(texture2D(uK1,u).rgb,texture2D(uK2,u).rgb,uKar);float m=smoothstep(0.,.03,u.x)*smoothstep(1.,.97,u.x)*smoothstep(0.,.03,u.y)*smoothstep(1.,.97,u.y);return c*c*m;}',
  'void main(){',
  ' float r=length(vP.xy);vec3 V=normalize(cameraPosition-vW);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 Ta=vT/max(r,.001);',
  ' float ic=smoothstep(.56,.6,r)*smoothstep(1.485,1.46,r);',
  ' float t=clamp((r-.6)/.86,0.,1.);',
  /* şarkı araları */
  ' float ara=1.;ara*=smoothstep(.004,.009,abs(r-.86));ara*=smoothstep(.004,.009,abs(r-1.05));ara*=smoothstep(.004,.009,abs(r-1.27));',
  ' float w=fwidth(r)*150.;float ol=mix(.5+.5*sin(r*150.*6.2831),.5,clamp(w*1.4,0.,1.));',
  ' float dok=.55+.45*n(r*190.)+.35*(n(r*41.)-.5);',
  ' vec3 c=vec3(.0035);',
  ' float ses=texture2D(uS,vec2(t,.5)).r*uCal;',
  ' for(int i=0;i<3;i++){vec3 L=normalize(uL[i]-vW);vec3 Hh=normalize(L+V);float d=dot(Ta,Hh);float s=sqrt(max(0.,1.-d*d));',
  '  float g=pow(s,700.)*.95+pow(s,90.)*.16+pow(s,16.)*.012;float duz=pow(max(dot(N,Hh),0.),260.)*1.6;',
  '  c+=uC[i]*(g*ic*ara*dok*(.7+.6*ol)*(.7+ses*1.7)+duz*(1.-ic*.7)+g*(1.-ara)*.05);}',
  ' c+=uC[0]*pow(ses,3.)*ic*(.012+.05*ol);',
  /* parlak yüzeyde kapağın yansıması */
  ' if(uYan>0.){vec3 Rr=reflect(-V,N);if(Rr.z<-.01){float q=(uZ-vW.z)/Rr.z;vec3 p=vW+Rr*q;vec2 u=(p.xy-uYer.xy)/uYer.zw+.5;vec3 y=vec3(0.);float jt=h(dot(gl_FragCoord.xy,vec2(.0671,.00583)))-.5;for(int k=-4;k<=4;k++)y+=kap(u+vec2(0.,(float(k)+jt)*.011));y/=9.;float f=pow(1.-max(dot(N,V),0.),2.2);c+=y/(1.+q*q*.1)*(.12+1.2*f)*uYan*(.8+.35*ol*ic);}}',
  ' c+=vec3(.03)*smoothstep(1.482,1.497,r);',
  ' gl_FragColor=vec4(c,1.);',
  ' #include <tonemapping_fragment>',
  ' #include <colorspace_fragment>',
  '}'].join('\n');

  function etiket(s){
    var k=document.createElement('canvas');k.width=k.height=512;var x=k.getContext('2d');
    x.fillStyle=s.isik;x.fillRect(0,0,512,512);
    x.fillStyle='#000';x.textAlign='center';
    x.font='800 30px Archivo,sans-serif';x.fillText('AURA SONIC',256,112);
    var ad=s.ad,b=44;do{x.font='700 '+(b-=2)+'px Archivo,sans-serif'}while(x.measureText(ad).width>390&&b>18);
    x.fillText(ad,256,350);
    x.font='500 27px Archivo,sans-serif';x.fillText(s.kim,256,392);
    x.font='600 24px Archivo,sans-serif';x.fillText('33⅓',256,440);
    x.lineWidth=2;x.globalAlpha=.5;x.beginPath();x.arc(256,256,60,0,7);x.stroke();x.beginPath();x.arc(256,256,248,0,7);x.stroke();x.globalAlpha=1;
    x.beginPath();x.arc(256,256,11,0,7);x.fill();
    var t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
  }
  /* plak: yüzü yerel +z */
  function plakYap(s){
    var g=new T.Group();
    var m=new T.ShaderMaterial({vertexShader:plakVS,fragmentShader:plakFS,side:T.DoubleSide,uniforms:{
      uL:{value:[new T.Vector3(),new T.Vector3(),new T.Vector3()]},uC:{value:[new T.Color(),new T.Color(),new T.Color()]},
      uS:{value:spekT},uCal:{value:0},uK1:{value:doku('assets/vip/kapak/'+s.k+'.jpg')},uK2:{value:doku('assets/vip/kapak/'+s.k+'.jpg')},uKar:{value:0},uYan:{value:0},uYer:{value:new T.Vector4(0,0,1,1)},uZ:{value:0}}});
    var yuz=new T.Mesh(new T.CircleGeometry(1.5,160),m);yuz.position.z=.016;g.add(yuz);
    var kenar=new T.Mesh(new T.CylinderGeometry(1.5,1.5,.03,160,1,false),new T.MeshStandardMaterial({color:0x050505,roughness:.3,metalness:.2,envMap:cevre,envMapIntensity:.5}));kenar.rotation.x=Math.PI/2;g.add(kenar);
    var et=new T.Mesh(new T.CircleGeometry(.5,72),new T.MeshStandardMaterial({map:etiket(s),roughness:.62,envMap:cevre,envMapIntensity:.25}));et.position.z=.019;g.add(et);
    g.userData={m:m,et:et};return g
  }
  function zarf(k,k2){
    var y=new T.MeshStandardMaterial({color:0x0b0a09,roughness:.8,envMap:cevre,envMapIntensity:.3});
    var f=function(u){return new T.MeshStandardMaterial({map:doku('assets/vip/kapak/'+u+'.jpg'),roughness:.42,envMap:cevre,envMapIntensity:.35,emissive:0xffffff,emissiveMap:doku('assets/vip/kapak/'+u+'.jpg'),emissiveIntensity:.32})};
    return new T.Mesh(new T.BoxGeometry(3.12,3.12,.045),[y,y,y,y,f(k),f(k2||k)])
  }

  /* ---------- 1. sahne: pikap ---------- */
  var s1=new T.Scene(),k1=new T.PerspectiveCamera(30,1,.1,60);
  var arka=new T.Mesh(new T.PlaneGeometry(40,22),new T.ShaderMaterial({depthWrite:false,uniforms:{a:{value:renk.a},b:{value:renk.b},o:{value:renk.o},z:{value:0},s:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
    'varying vec2 u;uniform vec3 a,b,o;uniform float z,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.54);}',
    'float hz(vec2 p,vec2 k,float aci,float g){vec2 d=p-k;float r=length(d);float t=atan(d.x,-d.y)-aci;return (smoothstep(g,g*.55,abs(t))*.6+exp(-t*t/(g*g*5.))*.25)*exp(-r*1.05)*smoothstep(0.,.1,r);}',
    'void main(){vec2 p=(u-.5)*vec2(4.,2.2);vec3 c=o*.22;',
    ' c+=a*sqrt(a)*.075*exp(-dot(p-vec2(.38,-.05),p-vec2(.38,-.05))*4.2)*(1.+s*.8);',
    ' c+=b*b*.05*exp(-dot(p-vec2(-.9,.1),p-vec2(-.9,.1))*2.4);',
    ' float y=.12+.2*s;',
    ' c+=a*hz(p,vec2(-.55,1.2),.5+.07*sin(z*.31),.1)*y;c+=b*hz(p,vec2(1.25,1.25),-.42+.06*sin(z*.27+2.),.09)*y*1.3;c+=a*hz(p,vec2(.7,1.25),.12+.05*sin(z*.22+4.),.055)*y*.7;',
    ' c+=(h(gl_FragCoord.xy+fract(z))-.5)*.012;gl_FragColor=vec4(max(c,0.),1.);',
    ' #include <tonemapping_fragment>',
    ' #include <colorspace_fragment>',
    '}'].join('\n')}));
  arka.position.set(0,1.5,-7);arka.renderOrder=-5;s1.add(arka);

  /* gövde */
  var sek=new T.Shape(),gw=2.55,gd=2.0,gr=.16;
  sek.moveTo(-gw+gr,-gd);sek.lineTo(gw-gr,-gd);sek.quadraticCurveTo(gw,-gd,gw,-gd+gr);sek.lineTo(gw,gd-gr);sek.quadraticCurveTo(gw,gd,gw-gr,gd);sek.lineTo(-gw+gr,gd);sek.quadraticCurveTo(-gw,gd,-gw,gd-gr);sek.lineTo(-gw,-gd+gr);sek.quadraticCurveTo(-gw,-gd,-gw+gr,-gd);
  var gov=new T.Mesh(new T.ExtrudeGeometry(sek,{depth:.26,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:6,curveSegments:10}),new T.MeshPhysicalMaterial({color:0x090807,roughness:.34,metalness:.1,clearcoat:1,clearcoatRoughness:.08,envMap:cevre,envMapIntensity:.8}));
  gov.rotation.x=-Math.PI/2;gov.position.set(.38,-.42,.02);s1.add(gov);
  var metal=new T.MeshStandardMaterial({color:0xcfcac0,roughness:.24,metalness:1,envMap:cevre,envMapIntensity:1.25}),
      koyu=new T.MeshStandardMaterial({color:0x17161a,roughness:.32,metalness:.9,envMap:cevre,envMapIntensity:1.1});
  function sil(r1,r2,h,m,x,y,z,ust){var c=new T.Mesh(new T.CylinderGeometry(r1,r2,h,72),m);c.position.set(x,y,z);(ust||s1).add(c);return c}
  /* tabla ve strobe noktaları */
  sil(1.57,1.57,.09,metal,0,-.045,0);
  var nk=document.createElement('canvas');nk.width=2048;nk.height=32;var nx=nk.getContext('2d');nx.fillStyle='#8f8a80';nx.fillRect(0,0,2048,32);nx.fillStyle='#17140f';for(var i=0;i<128;i++){nx.fillRect(i*16+4,5,8,9);nx.fillRect(i*16+5,20,6,7)}
  var nt=new T.CanvasTexture(nk);nt.colorSpace=T.SRGBColorSpace;
  var strobe=new T.Mesh(new T.CylinderGeometry(1.574,1.574,.075,128,1,true),new T.MeshStandardMaterial({map:nt,roughness:.35,metalness:.85,envMap:cevre,envMapIntensity:1.2}));strobe.position.y=-.05;s1.add(strobe);
  var plak=null,plakY=.02;
  sil(.022,.022,.16,metal,0,.08,0);
  /* kol */
  var PV=new T.Vector3(1.95,.0,-1.08),D=Math.hypot(PV.x,PV.z),L=2.02,th0=Math.atan2(PV.z,-PV.x);
  sil(.3,.32,.05,koyu,PV.x,-.09,PV.z);sil(.17,.19,.2,metal,PV.x,.0,PV.z);sil(.08,.08,.18,koyu,PV.x,.15,PV.z);
  var kol=new T.Group();kol.position.set(PV.x,.2,PV.z);s1.add(kol);
  var egri=new T.CatmullRomCurve3([new T.Vector3(-.32,0,0),new T.Vector3(.2,0,0),new T.Vector3(.9,.01,.035),new T.Vector3(1.5,0,.05),new T.Vector3(1.8,-.03,.02),new T.Vector3(L-.08,-.075,0)]);
  kol.add(new T.Mesh(new T.TubeGeometry(egri,60,.026,14),metal));
  var ag=sil(.105,.105,.24,koyu,-.42,0,0,kol);ag.rotation.z=Math.PI/2;var ag2=sil(.108,.108,.03,metal,-.34,0,0,kol);ag2.rotation.z=Math.PI/2;
  var kaf=new T.Mesh(new T.BoxGeometry(.27,.04,.12),koyu);kaf.position.set(L-.02,-.09,-.012);kaf.rotation.y=.36;kol.add(kaf);
  var ign=new T.Mesh(new T.BoxGeometry(.1,.06,.085),new T.MeshStandardMaterial({color:0xff9a3d,roughness:.4,emissive:0xff9a3d,emissiveIntensity:.25}));ign.position.set(L+.02,-.13,-.02);ign.rotation.y=.36;kol.add(ign);
  function aci(r){return th0+Math.acos(Math.min(1,(L*L+D*D-r*r)/(2*L*D)))}
  var bekle=aci(1.5)+.27;kol.rotation.y=bekle;

  /* arkadaki kapak */
  var kapY=1.4,kapZ=-2.35,kap=zarf('geceye','geceye');kap.position.set(-.05,kapY,kapZ);s1.add(kap);var yuzNo=0,donHedef=0;

  var i1=new T.SpotLight(0xffffff,170,30,.62,.7,2),i2=new T.SpotLight(0xffffff,150,30,.6,.8,2),i3=new T.SpotLight(0xfff2df,46,30,.42,.9,2);
  i1.position.set(-4.2,5.2,-3.6);i1.target.position.set(.2,0,0);i2.position.set(5.6,4.4,-2.4);i2.target.position.set(0,0,0);i3.position.set(1.2,5.4,5.2);i3.target.position.set(0,1.2,-2);
  [i1,i2,i3].forEach(function(l){s1.add(l,l.target)});

  /* havada toz */
  var tn=kucuk?120:260,tp=new Float32Array(tn*3);for(i=0;i<tn;i++){tp[i*3]=(Math.random()-.5)*9;tp[i*3+1]=Math.random()*4.2;tp[i*3+2]=-4+Math.random()*7}
  var tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(tp,3));
  var tc=document.createElement('canvas');tc.width=tc.height=32;var tx=tc.getContext('2d'),gg=tx.createRadialGradient(16,16,0,16,16,16);gg.addColorStop(0,'#fff');gg.addColorStop(1,'#fff0');tx.fillStyle=gg;tx.fillRect(0,0,32,32);
  var tm=new T.PointsMaterial({size:.034,map:new T.CanvasTexture(tc),transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),toz=new T.Points(tg,tm);s1.add(toz);

  /* ---------- 2. sahne: vitrin plakları ---------- */
  function vitrin(s){
    var sc=new T.Scene(),c=new T.PerspectiveCamera(28,1,.1,50);c.position.set(0,0,9.6);
    var g=new T.Group();sc.add(g);var z=s.tek?new T.Group():zarf(s.k);g.add(z);var p=plakYap(s);p.position.z=0;g.add(p);
    var a=new T.SpotLight(new T.Color(s.isik),190,40,.7,.8,2),b=new T.SpotLight(new T.Color(s.iki),160,40,.7,.8,2),d=new T.DirectionalLight(0xffffff,1.5);
    a.position.set(-5,4,5);b.position.set(6,-2,4);d.position.set(1,3,8);sc.add(a,b,d);
    var u=p.userData.m.uniforms;u.uL.value[0].copy(a.position);u.uL.value[1].copy(b.position);u.uL.value[2].copy(d.position);u.uC.value[0].set(s.isik).multiplyScalar(1.5);u.uC.value[1].set(s.iki).multiplyScalar(1.5);u.uC.value[2].setRGB(.7,.7,.7);
    return{sc:sc,c:c,g:g,z:z,p:p,yon:s.yon,tek:s.tek}
  }
  var vitrinler=[];

  var durum={cal:0,calH:0,ilerle:0,bas:0,fx:0,fy:0,fxh:0,fyh:0,kar:1},simdi=null,saat=new T.Clock(),zaman=0;
  addEventListener('pointermove',function(e){durum.fxh=e.clientX/innerWidth-.5;durum.fyh=e.clientY/innerHeight-.5},{passive:true});

  var A={};
  A.sarki=function(s,hemen){
    hedef.a.set(s.isik);hedef.b.set(s.iki);hedef.o.set(s.oda);
    if(!plak){plak=plakYap(s);plak.rotation.x=-Math.PI/2;plak.position.y=plakY;s1.add(plak);simdi=s;
      kap.material[4]=zarf(s.k).material[4];
      var u=plak.userData.m.uniforms;u.uYan.value=1;u.uYer.value.set(kap.position.x,kapY,3.12,3.12);u.uZ.value=kapZ;
      renk.a.copy(hedef.a);renk.b.copy(hedef.b);renk.o.copy(hedef.o);return}
    if(simdi&&simdi.k===s.k)return;
    simdi=s;var un=plak.userData.m.uniforms;un.uK1.value=un.uK2.value;un.uK2.value=doku('assets/vip/kapak/'+s.k+'.jpg');durum.kar=0;
    yuzNo^=1;donHedef+=Math.PI;kap.material[4+yuzNo]=zarf(s.k).material[4];
    var et=plak.userData.et;setTimeout(function(){et.material.map=etiket(s);et.material.needsUpdate=true},az?0:420)
  };
  A.caliyor=function(b){durum.calH=b?1:0};
  A.ilerleme=function(p){durum.ilerle=p};
  A.spektrum=function(d){var t=0;for(var i=0;i<64;i++){var v=d?d[Math.min(d.length-1,Math.floor(Math.pow(i/64,1.5)*d.length*.62)+1)]:0;spek[i*4]=spek[i*4]*.55+v*.45;spek[i*4+3]=255;if(i<9)t+=v}spekT.needsUpdate=true;durum.bas+=((t/9/255)-durum.bas)*.35;return durum.bas};
  A.vitrin=function(el,s){var v=vitrin(s);v.el=el;vitrinler.push(v)};

  function ciz(sc,c,x,y,w,h){var yy=H-y-h;R.setViewport(x,yy,w,h);R.setScissor(x,yy,w,h);R.render(sc,c)}
  var yum=function(a,b,k,dt){return a+(b-a)*(1-Math.exp(-k*dt))};
  var kah=document.getElementById('kahraman'),bosK=new T.Color();
  A.kare=function(){
    var dt=Math.min(saat.getDelta(),.05);zaman+=dt;
    R.setViewport(0,0,W,H);R.setScissor(0,0,W,H);R.clear();
    ['a','b','o'].forEach(function(k){renk[k].lerp(hedef[k],1-Math.exp(-2.6*dt))});
    durum.cal=yum(durum.cal,durum.calH,2.2,dt);durum.fx=yum(durum.fx,az?0:durum.fxh,3,dt);durum.fy=yum(durum.fy,az?0:durum.fyh,3,dt);
    var r=kah?kah.getBoundingClientRect():{bottom:0,top:0,height:0},i;
    if(r.bottom>0&&plak){
      var p=az?0:Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-H))),e=p*p*(3-2*p);
      /* şarkı değişince plak kalkıp iner */
      durum.kar=Math.min(1,durum.kar+dt*(az?9:1.15));var kr=durum.kar,kalk=Math.sin(Math.min(1,kr)*Math.PI);
      plak.position.y=plakY+kalk*.5;plak.rotation.z-=dt*(az?0:3.49*durum.cal);strobe.rotation.y=plak.rotation.z;
      plak.rotation.x=-Math.PI/2+kalk*.22;
      kap.rotation.y=yum(kap.rotation.y,donHedef,4.2,dt);kap.rotation.x=-.035;
      var u=plak.userData.m.uniforms;u.uKar.value=kr;u.uCal.value=durum.cal;
      var ku=1+durum.bas*.9*durum.cal;
      u.uL.value[0].copy(i1.position);u.uL.value[1].copy(i2.position);u.uL.value[2].set(1.5,6,-6);
      u.uC.value[0].copy(renk.a).multiplyScalar(1.75*ku);u.uC.value[1].copy(renk.b).multiplyScalar(1.6*ku);u.uC.value[2].setRGB(.4,.37,.33);
      i1.color.copy(renk.a);i2.color.copy(renk.b);i1.intensity=120*ku;i2.intensity=120*ku;
      ign.material.color.copy(renk.a);ign.material.emissive.copy(renk.a);tm.color.copy(renk.a);
      /* kol */
      var iner=durum.calH&&kr>=1,ha=iner?aci(1.44-.76*durum.ilerle):bekle;kol.rotation.y=yum(kol.rotation.y,ha,iner?2.6:3.2,dt);
      var yakin=Math.abs(kol.rotation.y-ha)<.03&&iner;kol.rotation.z=yum(kol.rotation.z,yakin?-.012:.075,4,dt);
      arka.material.uniforms.z.value=zaman;arka.material.uniforms.s.value=durum.bas*durum.cal;
      toz.rotation.y=zaman*.012;toz.position.y=Math.sin(zaman*.12)*.12;
      /* kamera: genişten oluklara iniş */
      var da=az?0:Math.sin(zaman*.16)*.12;
      var cx,cy,cz,hx,hy,hz;
      if(kucuk){cx=.4+da;cy=3.1;cz=13.4;hx=.2;hy=1.2;hz=-.6;k1.fov=30}
      else{cx=-1.9+da+durum.fx*.7;cy=2.75-durum.fy*.5;cz=7.7;hx=.12;hy=.98;hz=-.5;k1.fov=30.5}
      var L2=T.MathUtils.lerp;
      cx=L2(cx,-.5,e);cy=L2(cy,.62,e);cz=L2(cz,2.3,e);hx=L2(hx,.35,e);hy=L2(hy,.02,e);hz=L2(hz,-.3,e);
      k1.position.set(cx,cy,cz);k1.lookAt(hx,hy,hz);k1.aspect=W/H;
      if(kucuk)k1.setViewOffset(W,H,0,H*.2*(1-e),W,H);else k1.setViewOffset(W,H,-W*.205*(1-e),H*.0,W,H);
      k1.updateProjectionMatrix();
      ciz(s1,k1,0,0,W,H)
    }
    for(i=0;i<vitrinler.length;i++){var v=vitrinler[i],b=v.el.getBoundingClientRect();
      if(b.bottom<-20||b.top>H+20||b.width<2)continue;
      if(v.tek){var kc=az?0:Math.min(1,Math.max(0,scrollY/H));v.c.aspect=b.width/b.height;v.c.position.z=Math.max(6.2,6.2*(1.15/v.c.aspect)*.8);v.c.updateProjectionMatrix();
        v.g.rotation.set(-.62-kc*.5+durum.fy*.16,.34+durum.fx*.3,.12);v.g.position.set(kucuk?.75:.55,.25+kc*.9,0);v.p.rotation.z=-zaman*(az?0:.5);ciz(v.sc,v.c,b.left,b.top,b.width,b.height);continue}
      var o=az?.6:Math.min(1,Math.max(0,(H-b.top)/(H+b.height))),cik=Math.min(1,Math.max(0,(o-.2)/.32));cik=cik*cik*(3-2*cik);
      v.c.aspect=b.width/b.height;var sig=Math.max(1,1.2/v.c.aspect);v.c.position.z=8.3*sig;v.c.updateProjectionMatrix();
      v.g.rotation.y=(v.yon*.5)*(1-o*1.15)+(az?0:Math.sin(zaman*.35+i)*.05)+durum.fx*.25;v.g.rotation.x=.05+durum.fy*.16;
      v.z.position.x=-.72*cik;v.p.position.x=-.72*cik+1.62*cik;v.p.rotation.z=-(cik*2.4)-zaman*(az?0:.25);
      ciz(v.sc,v.c,b.left,b.top,b.width,b.height)
    }
  };
  A.boy=boy;return A
}
window.Sahne=kur;
})();
