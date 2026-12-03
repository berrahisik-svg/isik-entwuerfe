/* fx.js Teil 1: WebGL-Effekte aus Originkit (originkit.dev), Vanilla-Portierung wie bei antega, hier in den Farben von werkdreizehn.
   Die Shader-Logik stammt aus drei Originkit-Komponenten (originkit.dev):
     swirl-flow         -> Halbton-Wolkenfeld (Flächen, Blende beim Laden und Seitenwechsel)
     contour-embers     -> Isobaren der Wetterkarte mit wandernden Punkten
     liquid-distortion  -> Flüssige Bildverzerrung unter dem Mauszeiger
   Für antega nach Vanilla-JS übertragen (kein React, kein Tailwind), mit eigenen Farben,
   Masken für die Lesbarkeit, Pausieren außerhalb des Bildschirms und festem Standbild
   bei "prefers-reduced-motion". Ohne WebGL bleibt die Seite unverändert nutzbar. */
(function(){
  var d=document.documentElement, W=window;
  var anim=d.classList.contains('anim'), touch=d.classList.contains('touch');
  var $$=function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  function hex(c){ c=c.replace('#',''); return [parseInt(c.substr(0,2),16)/255,parseInt(c.substr(2,2),16)/255,parseInt(c.substr(4,2),16)/255]; }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }

  /* ---------- GL-Helfer ---------- */
  var PREC='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var VERT='attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.,1.);}';
  function shader(gl,type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ if(W.console) console.warn('fx shader',gl.getShaderInfoLog(s)); gl.deleteShader(s); return null; } return s; }
  function program(gl,vs,fs){ var a=shader(gl,gl.VERTEX_SHADER,vs), b=shader(gl,gl.FRAGMENT_SHADER,fs); if(!a||!b) return null; var p=gl.createProgram(); gl.attachShader(p,a); gl.attachShader(p,b); gl.bindAttribLocation(p,0,'aPos'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)){ if(W.console) console.warn('fx link',gl.getProgramInfoLog(p)); return null; } return p; }
  function uniforms(gl,p){ var u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); for(var i=0;i<n;i++){ var a=gl.getActiveUniform(p,i); if(a) u[a.name]=gl.getUniformLocation(p,a.name); } return u; }
  function triangle(gl){ var b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); }

  /* ---------- gemeinsamer Takt: nur sichtbare Flächen rechnen ---------- */
  var fields=[], raf=0, last=0, frame=0;
  var mouse={x:-1e4,y:-1e4,t:0};
  W.addEventListener('pointermove',function(e){ mouse.x=e.clientX; mouse.y=e.clientY; mouse.t=performance.now(); },{passive:true});
  function tick(now){
    raf=0; var dt=Math.min(.05,(now-last)/1000); last=now; frame++;
    var any=false;
    for(var i=0;i<fields.length;i++){ var f=fields[i]; if(!f.visible||!f.ready) continue; any=true; if(touch&&!f.every&&(frame&1)) continue; f.draw(touch&&!f.every?dt*2:dt,now); }
    if(any&&!document.hidden) raf=requestAnimationFrame(tick);
  }
  function kick(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) kick(); });
  var io=('IntersectionObserver' in W)?new IntersectionObserver(function(es){ es.forEach(function(en){ var f=en.target.__fx; if(!f) return; f.visible=en.isIntersecting; if(f.visible){ if(!f.ready&&!f.dead) f.init(); if(anim) kick(); else if(f.ready) f.draw(0,0); } }); },{rootMargin:'120px 0px'}):null;

  /* Eine Fläche: Canvas im Wirt, Kontext erst beim ersten Sichtbarwerden */
  function Field(host,frag,dprMax,setup,paint){
    var f=this; f.host=host; f.visible=false; f.ready=false; f.dead=false; f.clock=Math.random()*40; f.px=0; f.py=0; f.on=0; f.every=false;
    f.init=function(){
      var c=document.createElement('canvas'); var gl=null;
      try{ gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'}); }catch(e){}
      if(!gl){ f.dead=true; return; }
      var p=program(gl,VERT,frag); if(!p){ f.dead=true; return; }
      gl.useProgram(p); triangle(gl); f.gl=gl; f.u=uniforms(gl,p); f.c=c; host.appendChild(c); setup(f); f.ready=true;
      c.addEventListener('webglcontextlost',function(e){ e.preventDefault(); f.ready=false; f.dead=true; c.classList.remove('is-on'); });
    };
    f.size=function(){
      var c=f.c, dpr=Math.min(W.devicePixelRatio||1,dprMax), w=Math.max(1,Math.round(c.clientWidth*dpr)), h=Math.max(1,Math.round(c.clientHeight*dpr));
      if(c.width!==w||c.height!==h){ c.width=w; c.height=h; }
      f.gl.viewport(0,0,w,h); f.w=w; f.h=h; f.dpr=dpr;
    };
    f.pointer=function(dt){
      /* Zeiger relativ zur Fläche, weich nachgeführt */
      var r=f.c.getBoundingClientRect(), inside=!touch&&anim&&mouse.x>=r.left&&mouse.x<=r.right&&mouse.y>=r.top&&mouse.y<=r.bottom&&(performance.now()-mouse.t<4000);
      var k=1-Math.exp(-dt*7); f.on+=((inside?1:0)-f.on)*k;
      if(inside){ var nx=(mouse.x-r.left)/r.width, ny=(mouse.y-r.top)/r.height; f.px+=(nx-f.px)*k; f.py+=(ny-f.py)*k; }
    };
    f.draw=function(dt,now){ f.size(); paint(f,dt,now); f.gl.drawArrays(f.gl.TRIANGLES,0,3); if(!f.shown){ f.shown=true; f.c.classList.add('is-on'); } };
    host.__fx=f; fields.push(f); if(io) io.observe(host); else { f.visible=true; f.init(); kick(); }
  }

  /* =====================================================================
     1) Halbton-Wolkenfeld (Originkit: swirl-flow)
     ===================================================================== */
  var FLOW=PREC+
  'uniform vec2 uRes;uniform float uTime,uCell,uScale,uWarp,uSwirl;uniform vec2 uPointer;uniform float uPS,uPR;'+
  'mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}'+
  /* Feldstärke an einem Punkt: drei Faltungen, jede baut auf der vorigen auf */
  'float flow(vec2 frag){vec2 uv=frag/uRes;vec2 p=uv*2.-1.;p.x*=uRes.x/max(uRes.y,1.);'+
  'vec2 pr=p-uPointer;float pd=length(pr);float sw=uPS*exp(-(pd*pd)/max(uPR*uPR,.0001));pr=rot(sw)*pr;p=uPointer+pr;'+
  'vec2 f=p*uScale;float t=uTime*.4;'+
  'for(int i=1;i<4;i++){float fi=float(i);f*=rot(t*.1*uSwirl);f.x+=sin(f.y*2.*fi+t)*.5*uWarp;f.y+=cos(f.x*1.5*fi-t*.8)*.5*uWarp;}'+
  'return sin(f.x*2.+f.y*3.)*.5+.5;}';
  var HEAT_FRAG=FLOW+
  'uniform float uDot;uniform vec3 uBg,uBase,uAccent;uniform vec4 uMask;uniform vec2 uMaskB;'+
  'float ramp(float v,float a,float b){float m=clamp((v-a)/(b-a),0.,1.);return m*m*(3.-2.*m);}'+
  'void main(){float cs=max(uCell,2.);vec2 cc=(floor(gl_FragCoord.xy/cs)+.5)*cs;float inten=flow(cc);vec2 uv=cc/uRes;'+
  'float m=ramp(uv.x,uMask.x,uMask.y)*ramp(uv.y,uMask.z,uMask.w)*ramp(uv.y,uMaskB.x,uMaskB.y);'+
  'vec3 tone=mix(uBase,uAccent,smoothstep(.6,.9,inten));'+
  'float radius=inten*.45*uDot*m;float dist=length(fract(gl_FragCoord.xy/cs)-.5);float aa=1.1/cs;'+
  'float mask=(1.-smoothstep(radius-aa,radius+aa,dist))*step(.06,radius);'+
  'gl_FragColor=vec4(mix(uBg,tone,mask),1.);}';

  /* Voreinstellungen. mask = [x von, x bis, y von, y bis] in Flächenanteilen (y von unten),
     darunter bleibt das Feld leer, damit Text lesbar ist. n = Werte für schmale Bildschirme. */
  var OFF=[-2,-1,-2,-1], NOB=[-2,-1];
  var HEAT={
    foot:  {bg:'#0B1524',base:'#101f36',accent:'#1f3a61',pitch:10,dot:2.1,scale:1.45,mask:OFF,maskB:NOB, n:{pitch:8}},
    hero:  {bg:'#0B1524',base:'#1c3357',accent:'#F4B81C',pitch:10,dot:2.1,scale:1.6,mask:OFF,maskB:NOB, n:{accent:'#b98a12',pitch:8}},
    accent:{bg:'#F4B81C',base:'#eaae12',accent:'#d99c06',pitch:11,dot:2.2,scale:1.3,mask:OFF,maskB:NOB, n:{pitch:9}},
    menu:  {bg:'#0B1524',base:'#101f36',accent:'#1f3a61',pitch:9,dot:2.1,scale:1.5,mask:OFF,maskB:NOB, n:{}},
    band:  {bg:'#12213A',base:'#27456f',accent:'#D9E3EA',pitch:10,dot:1.85,scale:1.7,mask:OFF,maskB:NOB, n:{pitch:8}}
  };
  function heat(host){
    var name=host.getAttribute('data-heat'), base=HEAT[name]||HEAT.hero;
    if(name==='hero'&&host.parentNode.querySelector('.subhero__img')){
      var fit=function(){ var w=host.parentNode.querySelector('.wrap'); if(w){ host.style.bottom='auto'; host.style.height=(w.offsetTop+w.offsetHeight+70)+'px'; } };
      fit(); W.addEventListener('resize',fit); W.addEventListener('load',fit);
    }
    new Field(host,HEAT_FRAG,touch?1.5:2,function(f){
      var gl=f.gl,u=f.u; gl.uniform1f(u.uWarp,1); gl.uniform1f(u.uSwirl,1); gl.uniform1f(u.uPR,.5);
    },function(f,dt){
      var gl=f.gl,u=f.u, narrow=f.c.clientWidth<760, o=base, n=narrow?base.n:{};
      f.clock=(f.clock+dt*1.15)%15708; f.pointer(dt);
      var aspect=f.w/Math.max(f.h,1), bg=hex(o.bg), b=hex(o.base), a=hex(n.accent||o.accent), mk=n.mask||o.mask;
      gl.uniform2f(u.uRes,f.w,f.h); gl.uniform1f(u.uTime,f.clock); gl.uniform1f(u.uCell,Math.max(2,(n.pitch||o.pitch)*f.dpr));
      gl.uniform1f(u.uDot,o.dot); gl.uniform1f(u.uScale,o.scale*(aspect<1?.8:1));
      gl.uniform2f(u.uPointer,(f.px*2-1)*aspect,1-f.py*2); gl.uniform1f(u.uPS,4.2*f.on);
      gl.uniform3f(u.uBg,bg[0],bg[1],bg[2]); gl.uniform3f(u.uBase,b[0],b[1],b[2]); gl.uniform3f(u.uAccent,a[0],a[1],a[2]);
      gl.uniform4f(u.uMask,mk[0],mk[1],mk[2],mk[3]); var mb=n.maskB||o.maskB; gl.uniform2f(u.uMaskB,mb[0],mb[1]);
    });
  }

  /* =====================================================================
     2) Wärmeraster-Blende: derselbe Fluss als deckende Punkte, die sich auflösen.
        Ersetzt den Vorhang beim ersten Laden und trägt den Seitenwechsel.
     ===================================================================== */
  var VEIL_FRAG=FLOW+
  'uniform float uCover;uniform vec3 uInk,uAccent;'+
  'void main(){float cs=max(uCell,2.);vec2 cc=(floor(gl_FragCoord.xy/cs)+.5)*cs;float inten=flow(cc);vec2 uv=cc/uRes;'+
  'float k=clamp(uCover*3.1-(1.-inten)*1.5-uv.y*.6,0.,1.);float radius=.82*k;'+
  'float dist=length(fract(gl_FragCoord.xy/cs)-.5);float aa=1.1/cs;'+
  'float a=(1.-smoothstep(radius-aa,radius+aa,dist))*step(.02,radius);'+
  'vec3 c=mix(uInk,uAccent,smoothstep(.55,.9,inten)*clamp((1.-uCover)*1.6,0.,1.));'+
  'gl_FragColor=vec4(c*a,a);}';
  var veil=null;
  function makeVeil(){
    if(veil) return veil;
    var c=document.createElement('canvas'), gl=null; c.className='veilfx';
    try{ gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false}); }catch(e){}
    if(!gl) return null;
    var p=program(gl,VERT,VEIL_FRAG); if(!p) return null;
    gl.useProgram(p); triangle(gl); var u=uniforms(gl,p); document.body.appendChild(c);
    var ink=hex('#0B1524'), ac=hex('#F4B81C'), t0=Math.random()*40, id=0;
    function draw(cover){
      var dpr=Math.min(W.devicePixelRatio||1,touch?1.5:2), w=Math.max(1,Math.round(W.innerWidth*dpr)), h=Math.max(1,Math.round(W.innerHeight*dpr));
      if(c.width!==w||c.height!==h){ c.width=w; c.height=h; }
      gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes,w,h); gl.uniform1f(u.uTime,t0+performance.now()/1000*1.4); gl.uniform1f(u.uCell,(W.innerWidth<760?11:14)*dpr);
      gl.uniform1f(u.uScale,1.25); gl.uniform1f(u.uWarp,1); gl.uniform1f(u.uSwirl,1); gl.uniform2f(u.uPointer,0,0); gl.uniform1f(u.uPS,0); gl.uniform1f(u.uPR,.5);
      gl.uniform1f(u.uCover,cover); gl.uniform3f(u.uInk,ink[0],ink[1],ink[2]); gl.uniform3f(u.uAccent,ac[0],ac[1],ac[2]);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function ease(x){ return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; }
    veil={
      el:c, set:function(v){ c.classList.add('is-on'); draw(v); },
      /* von -> bis in dur Sekunden, danach done() */
      run:function(from,to,dur,done){ var my=++id, s=performance.now(); c.classList.add('is-on');
        (function step(){ if(my!==id) return; var x=clamp((performance.now()-s)/(dur*1000),0,1); draw(from+(to-from)*(to<from?1-Math.pow(1-x,2.4):ease(x))); if(x<1) requestAnimationFrame(step); else { if(to<=0) c.classList.remove('is-on'); if(done) done(); } })(); },
      off:function(){ id++; c.classList.remove('is-on'); }
    };
    return veil;
  }

  /* =====================================================================
     3) Isothermen (Originkit: contour-embers)
     ===================================================================== */
  var ISO_FRAG=PREC+
  'uniform vec2 uRes;uniform float uTime;uniform vec3 uBg,uBase,uAccent;uniform vec2 uFocus;uniform float uLevels,uScale;uniform vec2 uDir;'+
  'uniform float uWarpAmt,uHalfWidth,uSparkLevels,uPhase,uDrift,uAmp,uReach,uHover,uSpark;'+
  'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}'+
  /* Wertrauschen mit Ableitung: liefert (Wert, d/dx, d/dy), daraus wird die Linienbreite in Pixeln */
  'vec3 vnoiseD(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.-2.*f);vec2 du=6.*f*(1.-f);'+
  'float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.));float k1=b-a,k2=c-a,k3=a-b-c+d;'+
  'return vec3(a+k1*u.x+k2*u.y+k3*u.x*u.y,vec2(k1+k3*u.y,k2+k3*u.x)*du);}'+
  'vec3 fbmD(vec2 p){vec3 s=vec3(0.);float amp=.5,fr=1.;for(int i=0;i<3;i++){vec3 n=vnoiseD(p*fr+float(i)*17.3);s.x+=amp*n.x;s.yz+=amp*fr*n.yz;fr*=2.07;amp*=.5;}return s;}'+
  'void main(){vec2 uv=gl_FragCoord.xy/uRes;float aspect=uRes.x/uRes.y;vec2 p=vec2(uv.x*aspect,uv.y);float px=1./uRes.y;'+
  /* Rampe, vom Rauschen gebogen: lange, fast parallele Linien statt geschlossener Flecken */
  'vec3 nf=fbmD(p*uScale+vec2(uDrift,uDrift*.6));float f=dot(p,uDir)+(nf.x-.5)*uWarpAmt;vec2 gradF=uDir+nf.yz*uScale*uWarpAmt;'+
  /* Zeiger hebt einen Kegel mit gleichmäßig verteilten Ringen */
  'float R=max(uReach,1e-4);vec2 rv=p-uFocus;float dd=length(rv);vec2 un=dd>1e-6?rv/dd:vec2(0.);float x=dd/R;'+
  'float base=dot(uFocus,uDir);float dome=base+uAmp*max(0.,1.-x);float dDome=x<1.?-uAmp/R:0.;'+
  'float st=clamp(x-1.,0.,1.);float k=(1.-st*st*(3.-2.*st))*uHover;float dK=(-(6.*st*(1.-st))/R)*uHover;'+
  'float terrain=f;f=terrain*(1.-k)+dome*k;gradF=gradF*(1.-k)+(dome-terrain)*dK*un+k*dDome*un;'+
  'float gfLen=max(length(gradF),1e-5);float ff=f*uLevels;float sf=(fract(ff)-.5)/(uLevels*gfLen);float df=abs(sf);'+
  'float line=1.-smoothstep(uHalfWidth-px*.7,uHalfWidth+px*.7,df);'+
  'float spacing=1./(uLevels*gfLen);line*=smoothstep(.9,1.8,spacing/max(2.*uHalfWidth,px));'+
  'vec3 col=mix(uBg,uBase,line);'+
  /* Wandernde Punkte an den Schnittstellen zweier Felder */
  'if(uSparkLevels>0.){vec3 ng=fbmD(p*uScale*.71+vec2(43.7,11.9));vec2 gradG=ng.yz*uScale*.71;float ggLen=max(length(gradG),1e-5);'+
  'float gg=ng.x*uSparkLevels-uPhase;float sg=(fract(gg+.5)-.5)/(uSparkLevels*ggLen);'+
  'vec2 nfDir=gradF/gfLen;vec2 ngDir=gradG/ggLen;vec2 off=sf*nfDir+sg*ngDir;'+
  'vec2 id=vec2(floor(ff),floor(gg+.5));float r1=h21(id);float r2=h21(id+7.31);'+
  'float cr=abs(nfDir.x*ngDir.y-nfDir.y*ngDir.x);float cond=smoothstep(.62,.86,cr);'+
  'float size=px*uSpark*(1.+1.6*r1*r1);float dot_=1.-smoothstep(size-px*.8,size+px*.8,length(off));'+
  'col=mix(col,uAccent,dot_*cond*step(.45,r2));}'+
  'gl_FragColor=vec4(col,1.);}';
  var ISO={
    paper:{bg:'#F3F5F6',base:'#c3cfd8',accent:'#12213A'},
    sky:  {bg:'#D9E3EA',base:'#a9bccb',accent:'#12213A'},
    ink:  {bg:'#0B1524',base:'#25395a',accent:'#F4B81C'},
    navy: {bg:'#12213A',base:'#2c446b',accent:'#F4B81C'},
    rain: {bg:'#3F5F7A',base:'#6f8ca4',accent:'#F4B81C'},
    sun:  {bg:'#F4B81C',base:'#d39c0c',accent:'#0B1524'},
    snow: {bg:'#FFFFFF',base:'#c9d5de',accent:'#12213A'}
  };
  function iso(host){
    var o=ISO[host.getAttribute('data-iso')]||ISO.paper, bg=hex(o.bg), b=hex(o.base), a=hex(o.accent);
    new Field(host,ISO_FRAG,touch?1.5:2,function(){},function(f,dt){
      var gl=f.gl,u=f.u; f.clock=(f.clock+dt)%4096; f.pointer(dt);
      var aspect=f.w/f.h, cssH=f.h/f.dpr;
      /* Dichte als Linienabstand in CSS-Pixeln, damit hohe und flache Flächen gleich aussehen */
      var lines=clamp(cssH/34,5,60), scale=clamp(cssH/420,1,3.2), warpRatio=.46*1.5, warpAmt=warpRatio/(.43*scale), levels=lines/Math.sqrt(1+warpRatio*warpRatio), ang=28*Math.PI/180, rings=5;
      gl.uniform2f(u.uRes,f.w,f.h); gl.uniform1f(u.uTime,f.clock);
      gl.uniform3f(u.uBg,bg[0],bg[1],bg[2]); gl.uniform3f(u.uBase,b[0],b[1],b[2]); gl.uniform3f(u.uAccent,a[0],a[1],a[2]);
      gl.uniform2f(u.uFocus,f.px*aspect,1-f.py); gl.uniform1f(u.uLevels,levels); gl.uniform1f(u.uScale,scale); gl.uniform2f(u.uDir,Math.cos(ang),Math.sin(ang));
      gl.uniform1f(u.uWarpAmt,warpAmt); gl.uniform1f(u.uHalfWidth,(1.3*.5*f.dpr)/f.h);
      gl.uniform1f(u.uSparkLevels,13); gl.uniform1f(u.uPhase,f.clock*.42*.55); gl.uniform1f(u.uDrift,f.clock*.012*1.6);
      gl.uniform1f(u.uAmp,rings/levels); gl.uniform1f(u.uReach,clamp(150/cssH,.08,.5)); gl.uniform1f(u.uHover,clamp(f.on,0,1)); gl.uniform1f(u.uSpark,(f.c.clientWidth<760?1.4:1.9)*f.dpr);
    });
  }

  /* =====================================================================
     4) Flüssige Bildverzerrung (Originkit: liquid-distortion)
        Eine gemeinsame Strömungssimulation, die jeweils in das berührte Bild wandert.
     ===================================================================== */
  function liquid(figs){
    var c=document.createElement('canvas'), gl=null; c.className='liq';
    try{ gl=c.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false}); }catch(e){}
    if(!gl) return;
    /* Gleitkomma-Texturen als Renderziel: erst float, dann half float; sonst kein Effekt */
    var type=null, hf=gl.getExtension('OES_texture_half_float');
    function okType(t){ var tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,4,4,0,gl.RGBA,t,null); var fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0); var ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.deleteFramebuffer(fb); gl.deleteTexture(tx); return ok; }
    if(gl.getExtension('OES_texture_float')&&gl.getExtension('OES_texture_float_linear')){ gl.getExtension('WEBGL_color_buffer_float'); if(okType(gl.FLOAT)) type=gl.FLOAT; }
    if(type===null&&hf&&gl.getExtension('OES_texture_half_float_linear')){ gl.getExtension('EXT_color_buffer_half_float'); if(okType(hf.HALF_FLOAT_OES)) type=hf.HALF_FLOAT_OES; }
    if(type===null) return;

    var V='precision highp float;attribute vec2 aPos;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 u_texel;'+
      'void main(){vUv=.5*(aPos+1.);vL=vUv-vec2(u_texel.x,0.);vR=vUv+vec2(u_texel.x,0.);vT=vUv+vec2(0.,u_texel.y);vB=vUv-vec2(0.,u_texel.y);gl_Position=vec4(aPos,0.,1.);}';
    var H='precision highp float;precision highp sampler2D;varying vec2 vUv,vL,vR,vT,vB;';
    var F_ADV=H+'uniform sampler2D u_velocity_texture,u_input_texture;uniform vec2 u_texel,u_output_textel;uniform float u_dt,u_dissipation;'+
      'vec4 bilerp(sampler2D sam,vec2 uv,vec2 ts){vec2 st=uv/ts-.5;vec2 iuv=floor(st);vec2 fuv=fract(st);vec4 a=texture2D(sam,(iuv+vec2(.5,.5))*ts);vec4 b=texture2D(sam,(iuv+vec2(1.5,.5))*ts);vec4 c=texture2D(sam,(iuv+vec2(.5,1.5))*ts);vec4 d=texture2D(sam,(iuv+vec2(1.5,1.5))*ts);return mix(mix(a,b,fuv.x),mix(c,d,fuv.x),fuv.y);}'+
      'void main(){vec2 coord=vUv-u_dt*bilerp(u_velocity_texture,vUv,u_texel).xy*u_texel;gl_FragColor=u_dissipation*bilerp(u_input_texture,coord,u_output_textel);}';
    var F_DIV=H+'uniform sampler2D u_velocity_texture;void main(){float L=texture2D(u_velocity_texture,vL).x;float R=texture2D(u_velocity_texture,vR).x;float T=texture2D(u_velocity_texture,vT).y;float B=texture2D(u_velocity_texture,vB).y;gl_FragColor=vec4(.25*(R-L+T-B),0.,0.,1.);}';
    var F_PRE=H+'uniform sampler2D u_pressure_texture,u_divergence_texture;void main(){float L=texture2D(u_pressure_texture,vL).x;float R=texture2D(u_pressure_texture,vR).x;float T=texture2D(u_pressure_texture,vT).x;float B=texture2D(u_pressure_texture,vB).x;float dv=texture2D(u_divergence_texture,vUv).x;gl_FragColor=vec4((L+R+B+T-dv)*.25,0.,0.,1.);}';
    var F_GRA=H+'uniform sampler2D u_pressure_texture,u_velocity_texture;void main(){float L=texture2D(u_pressure_texture,vL).x;float R=texture2D(u_pressure_texture,vR).x;float T=texture2D(u_pressure_texture,vT).x;float B=texture2D(u_pressure_texture,vB).x;vec2 v=texture2D(u_velocity_texture,vUv).xy;v-=vec2(R-L,T-B);gl_FragColor=vec4(v,0.,1.);}';
    var F_PNT=H+'uniform sampler2D u_input_texture;uniform float u_ratio;uniform vec3 u_point_value;uniform vec2 u_point;uniform float u_point_size;'+
      'void main(){vec2 p=vUv-u_point;p.x*=u_ratio;vec3 splat=.6*pow(2.,-dot(p,p)/u_point_size)*u_point_value;gl_FragColor=vec4(texture2D(u_input_texture,vUv).xyz+splat,1.);}';
    var F_OUT=H+'uniform float u_ratio,u_img_ratio,u_disturb_power;uniform sampler2D u_output_texture,u_velocity_texture,u_image;'+
      /* Bild wie object-fit: cover einpassen */
      'vec2 img_uv(){vec2 uv=vUv-.5;vec2 sc=vec2(1.);if(u_ratio>u_img_ratio){sc.y=u_img_ratio/u_ratio;}else{sc.x=u_ratio/u_img_ratio;}return uv*sc+.5;}'+
      'void main(){float off=texture2D(u_output_texture,vUv).r;vec2 v=texture2D(u_velocity_texture,vUv).xy+.001;vec2 uv=img_uv()-2.*u_disturb_power*normalize(v)*off;uv=clamp(uv,0.,1.);'+
      'gl_FragColor=vec4(texture2D(u_image,vec2(uv.x,1.-uv.y)).rgb,1.);}';
    function prog(fs){ var p=program(gl,V,fs); return p?{p:p,u:uniforms(gl,p)}:null; }
    var P={pnt:prog(F_PNT),div:prog(F_DIV),pre:prog(F_PRE),gra:prog(F_GRA),adv:prog(F_ADV),out:prog(F_OUT)};
    for(var key in P){ if(!P[key]) return; }
    var vb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),gl.STATIC_DRAW);
    var eb=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.enableVertexAttribArray(0);
    function blit(t){ if(t){ gl.viewport(0,0,t.w,t.h); gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo); } else { gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER,null); } gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0); }
    function fbo(w,h){ gl.activeTexture(gl.TEXTURE0); var tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,type,null);
      var fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0); gl.viewport(0,0,w,h); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT);
      return {fbo:fb,tx:tx,w:w,h:h,attach:function(id){ gl.activeTexture(gl.TEXTURE0+id); gl.bindTexture(gl.TEXTURE_2D,tx); return id; },free:function(){ gl.deleteFramebuffer(fb); gl.deleteTexture(tx); }}; }
    function dbl(w,h){ var a=fbo(w,h), b=fbo(w,h); return {tx:1/w,ty:1/h,read:function(){ return a; },write:function(){ return b; },swap:function(){ var t=a; a=b; b=t; },free:function(){ a.free(); b.free(); }}; }

    var outC,vel,dvg,prs, imgTex=gl.createTexture(), imgRatio=1, cur=null, hover=false, running=0, lastMove=0, ptr={x:0,y:0,dx:0,dy:0,moved:false}, cw=1,ch=1;
    gl.bindTexture(gl.TEXTURE_2D,imgTex); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    function setup(fig,img){
      cw=fig.clientWidth; ch=fig.clientHeight; var dpr=Math.min(W.devicePixelRatio||1,1.5);
      c.width=Math.max(2,Math.round(cw*dpr)); c.height=Math.max(2,Math.round(ch*dpr));
      var rh=256, rw=Math.round(rh*cw/Math.max(1,ch));
      if(outC){ outC.free(); vel.free(); dvg.free(); prs.free(); }
      outC=dbl(rw,rh); vel=dbl(rw,rh); dvg=fbo(rw,rh); prs=dbl(rw,rh);
      imgRatio=img.naturalWidth/Math.max(1,img.naturalHeight);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,imgTex);
      try{ gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); }catch(e){ return false; }
      return true;
    }
    function render(){
      if(!cur){ running=0; return; }
      var dt=1/60, ratio=cw/Math.max(1,ch);
      if(ptr.moved){
        ptr.moved=false;
        gl.useProgram(P.pnt.p); gl.uniform1i(P.pnt.u.u_input_texture,vel.read().attach(1)); gl.uniform1f(P.pnt.u.u_ratio,ratio);
        gl.uniform2f(P.pnt.u.u_point,ptr.x/cw,1-ptr.y/ch); gl.uniform3f(P.pnt.u.u_point_value,ptr.dx,-ptr.dy,0);
        var rr=54/ch; gl.uniform1f(P.pnt.u.u_point_size,rr*rr); blit(vel.write()); vel.swap();
        gl.uniform1i(P.pnt.u.u_input_texture,outC.read().attach(1)); gl.uniform3f(P.pnt.u.u_point_value,25*.001,0,0); blit(outC.write()); outC.swap();
      }
      gl.useProgram(P.div.p); gl.uniform2f(P.div.u.u_texel,vel.tx,vel.ty); gl.uniform1i(P.div.u.u_velocity_texture,vel.read().attach(1)); blit(dvg);
      gl.useProgram(P.pre.p); gl.uniform2f(P.pre.u.u_texel,vel.tx,vel.ty); gl.uniform1i(P.pre.u.u_divergence_texture,dvg.attach(1));
      for(var i=0;i<14;i++){ gl.uniform1i(P.pre.u.u_pressure_texture,prs.read().attach(2)); blit(prs.write()); prs.swap(); }
      gl.useProgram(P.gra.p); gl.uniform2f(P.gra.u.u_texel,vel.tx,vel.ty); gl.uniform1i(P.gra.u.u_pressure_texture,prs.read().attach(1)); gl.uniform1i(P.gra.u.u_velocity_texture,vel.read().attach(2)); blit(vel.write()); vel.swap();
      gl.useProgram(P.adv.p); gl.uniform2f(P.adv.u.u_texel,vel.tx,vel.ty); gl.uniform2f(P.adv.u.u_output_textel,vel.tx,vel.ty);
      gl.uniform1i(P.adv.u.u_velocity_texture,vel.read().attach(1)); gl.uniform1i(P.adv.u.u_input_texture,vel.read().attach(1)); gl.uniform1f(P.adv.u.u_dt,dt); gl.uniform1f(P.adv.u.u_dissipation,.97); blit(vel.write()); vel.swap();
      gl.uniform1i(P.adv.u.u_velocity_texture,vel.read().attach(1)); gl.uniform1i(P.adv.u.u_input_texture,outC.read().attach(2)); gl.uniform1f(P.adv.u.u_dt,8*dt); gl.uniform1f(P.adv.u.u_dissipation,.98); blit(outC.write()); outC.swap();
      gl.useProgram(P.out.p); gl.uniform1i(P.out.u.u_velocity_texture,vel.read().attach(2)); gl.uniform1i(P.out.u.u_output_texture,outC.read().attach(1));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,imgTex); gl.uniform1i(P.out.u.u_image,0);
      gl.uniform1f(P.out.u.u_ratio,ratio); gl.uniform1f(P.out.u.u_img_ratio,imgRatio); gl.uniform1f(P.out.u.u_disturb_power,.5); blit(null);
      if(!c.classList.contains('is-on')) c.classList.add('is-on');
      /* Nach dem Verlassen ausklingen lassen, dann anhalten */
      if(!hover&&performance.now()-lastMove>1500){ c.classList.remove('is-on'); cur=null; running=0; return; }
      running=requestAnimationFrame(render);
    }
    figs.forEach(function(fig){
      var img=fig.querySelector('img'); if(!img) return;
      fig.addEventListener('pointerenter',function(e){
        if(e.pointerType==='touch'||!img.complete||!img.naturalWidth) return;
        /* erst wenn das Bild seine Einblendung beendet hat, sonst passt die Lage nicht */
        var tr=getComputedStyle(img).transform; if(tr&&tr!=='none'){ var m=tr.match(/matrix\(([^,]+)/); if(m&&Math.abs(parseFloat(m[1])-1)>.01) return; }
        var r=fig.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; ptr.moved=false; hover=true; lastMove=performance.now();
        if(cur!==fig){ c.classList.remove('is-on'); if(!setup(fig,img)) return; fig.appendChild(c); cur=fig; }
        if(!running) running=requestAnimationFrame(render);
      });
      fig.addEventListener('pointermove',function(e){
        if(cur!==fig||!hover) return; var r=fig.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
        ptr.dx=6*(x-ptr.x); ptr.dy=6*(y-ptr.y); ptr.x=x; ptr.y=y; ptr.moved=true; lastMove=performance.now();
      },{passive:true});
      fig.addEventListener('pointerleave',function(){ if(cur===fig){ hover=false; } });
    });
    W.addEventListener('resize',function(){ if(cur){ c.classList.remove('is-on'); cur=null; hover=false; } });
  }


  /* 5) Wolkenhimmel (eigener Shader, Variante B) */
  var WOLKEN_FRAG=PREC+'uniform vec2 uRes;uniform float uTime;uniform vec3 uBg,uWolke;'+
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}'+
  'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}'+
  'void main(){vec2 uv=gl_FragCoord.xy/uRes.y;vec2 p=uv*vec2(1.3,2.1)+vec2(uTime*.035,0.);float d=fbm(p+fbm(p*1.7-vec2(uTime*.02,0.))*.6);float c=smoothstep(.46,.74,d);float sh=smoothstep(.45,.85,fbm(p+vec2(.07,-.1)));vec3 col=mix(uBg,uWolke,c);col=mix(col,uBg,c*(1.-sh)*.4);gl_FragColor=vec4(col,1.);}';
  var WOLKEN={ink:['#0B1524','#1b3152'],navy:['#12213A','#2a426a'],paper:['#F3F5F6','#dbe6ee'],sky:['#D9E3EA','#f6f9fb'],sun:['#F4B81C','#f9d466']};
  function wolken(host){
    var o=WOLKEN[host.getAttribute('data-wolken')]||WOLKEN.ink, bg=hex(o[0]), w=hex(o[1]);
    new Field(host,WOLKEN_FRAG,1.5,function(){},function(f,dt){ var gl=f.gl,u=f.u; f.clock=(f.clock+dt)%4096;
      gl.uniform2f(u.uRes,f.w,f.h); gl.uniform1f(u.uTime,f.clock); gl.uniform3f(u.uBg,bg[0],bg[1],bg[2]); gl.uniform3f(u.uWolke,w[0],w[1],w[2]); });
  }

  /* 6) Lamellenfeld (eigener Shader, Variante C): Lamellen öffnen sich in Wellen und unter dem Mauszeiger, Licht fällt durch */
  var LAMF_FRAG=PREC+'uniform vec2 uRes,uMaus;uniform float uTime,uN,uAn,uGrund;uniform vec3 uLam,uLicht;'+
  'void main(){vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;float y=uv.y-uv.x*.07;float id=floor(y*uN),f=fract(y*uN);'+
  'float dm=length((uv-uMaus)*vec2(asp,1.));float welle=.5+.5*sin(uTime*.55+id*.5+uv.x*3.+sin(uTime*.21+id)*.8);'+
  'float open=uGrund*welle*welle;open=max(open,uAn*smoothstep(.42,.02,dm));'+
  'float w=mix(.985,.42,open);float t=(f-.5)/w+.5;float in_=step(abs(f-.5),w*.5);'+
  'vec3 lam=uLam*(1.-.16*open)+vec3(.05)*open*(1.-t);lam*=1.-.22*smoothstep(.0,.12,t)*0.-.18*(1.-smoothstep(.0,.1,t));'+
  'vec3 licht=uLicht*(.9+.1*sin(uv.x*40.+uTime));gl_FragColor=vec4(mix(licht,lam,in_),1.);}';
  var LAMF={ink:['#0B1524','#F4B81C',.2],navy:['#12213A','#F4B81C',.3],paper:['#F3F5F6','#F4B81C',.26],sky:['#D9E3EA','#FFFFFF',.34],sun:['#F4B81C','#FFFFFF',.34]};
  function lamf(host){
    var o=LAMF[host.getAttribute('data-lamf')]||LAMF.ink, a=hex(o[0]), b=hex(o[1]);
    new Field(host,LAMF_FRAG,2,function(){},function(f,dt){ var gl=f.gl,u=f.u; f.clock=(f.clock+dt)%4096; f.pointer(dt);
      gl.uniform2f(u.uRes,f.w,f.h); gl.uniform1f(u.uTime,f.clock); gl.uniform2f(u.uMaus,f.px,1-f.py); gl.uniform1f(u.uAn,clamp(f.on,0,1)*.95);
      gl.uniform1f(u.uN,clamp(Math.round(f.h/f.dpr/44),5,40)); gl.uniform1f(u.uGrund,o[2]); gl.uniform3f(u.uLam,a[0],a[1],a[2]); gl.uniform3f(u.uLicht,b[0],b[1],b[2]); });
  }

  /* ---------- Start ---------- */
  W.w13Fx={ veil:function(){ return anim?makeVeil():null; } };
  function start(){
    $$('.gl[data-heat]').forEach(heat);
    $$('.gl[data-iso]').forEach(iso);
    $$('.gl[data-wolken]').forEach(wolken);
    $$('.gl[data-lamf]').forEach(lamf);
    if(anim&&!touch&&W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches){
      var figs=$$('[data-liquid]'); if(figs.length) liquid(figs);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();

/* fx.js Teil 2: Wetter auf Glas (eigener Shader) */
/* fx.js: Wetter auf Glas (WebGL, ohne Bibliothek).
   Ein Foto liegt als Textur hinter einer Scheibe. Drei Zustände, weich überblendet:
   Sonne  = wandernde Lamellenschatten, warmes Licht
   Regen  = stehende und laufende Tropfen, die das Bild brechen; dazwischen beschlägt die Scheibe
   Schnee = vier Ebenen fallender Flocken, kühles Licht
   Rechnet nur, solange die Fläche sichtbar ist. Ohne WebGL bleibt das Foto stehen. */
(function(){
  var d=document.documentElement, W=window;
  var VERT='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG=[
  'precision highp float;',
  'uniform sampler2D uTex;uniform vec2 uRes;uniform vec2 uImg;uniform float uT;uniform vec3 uM;uniform vec2 uMaus;',
  'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
  'vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.1));}',
  'vec2 cover(vec2 uv){float rs=uRes.x/uRes.y,ri=uImg.x/uImg.y;vec2 s=rs>ri?vec2(1.,ri/rs):vec2(rs/ri,1.);return (uv-.5)*s+.5;}',
  /* stehende Tropfen: entstehen, wachsen, verschwinden */
  'vec3 steh(vec2 p,float t,float sc){vec2 g=p*sc;vec2 id=floor(g);vec2 f=fract(g)-.5;vec2 r=h22(id);',
  ' float leben=fract(t*.05*(.6+r.x)+r.y);float gr=mix(.06,.24,r.x*r.x)*smoothstep(0.,.12,leben)*smoothstep(1.,.75,leben);',
  ' vec2 dd=f-(r-.5)*.55;float m=smoothstep(gr,gr*.5,length(dd));return vec3(-dd*m*1.5/sc*6.,m);}',
  /* laufende Tropfen mit Spur */
  'vec3 lauf(vec2 p,float t,float sx){vec2 g=p*vec2(sx,1.7);float sp=floor(g.x);float n=h21(vec2(sp,sx));',
  ' g.y+=t*(.16+.2*n)+n*7.;vec2 id=floor(g);vec2 f=fract(g)-.5;float r=h21(id+sx);if(r<.38)return vec3(0.);',
  ' float x=(r-.5)*.45+sin(g.y*5.+r*6.28)*.05;vec2 dd=(f-vec2(x,-.28))*vec2(1./sx,1./1.7);',
  ' float kopf=smoothstep(.016,.007,length(dd*vec2(1.,.8)));',
  ' float spur=smoothstep(.0055,.0,abs(dd.x))*smoothstep(.5,-.28,f.y)*step(-.28,f.y)*.55;',
  ' vec2 off=-dd*kopf*22.+vec2(-dd.x*spur*30.,0.);return vec3(off,max(kopf,spur));}',
  'vec3 bild(vec2 uv){return texture2D(uTex,cover(clamp(uv,0.,1.))).rgb;}',
  'void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 p=uv*vec2(uRes.x/uRes.y,1.);float t=uT;',
  ' float sonne=uM.x,regen=uM.y,schnee=uM.z;',
  ' vec3 a=steh(p,t,9.)+steh(p+3.7,t+11.,17.)*.7+lauf(p,t,11.)+lauf(p+.37,t*1.3+4.,17.)*.8;',
  ' float m=clamp(a.z,0.,1.)*regen;vec2 off=a.xy*regen;',
  ' vec3 scharf=bild(uv+off*.9);',
  ' vec3 weich=vec3(0.);float rad=.0075;',
  ' for(int i=0;i<8;i++){float w=float(i)*.785;weich+=bild(uv+vec2(cos(w),sin(w))*rad);}',
  ' weich=(weich+bild(uv))/9.;',
  ' vec3 col=mix(scharf,mix(weich,vec3(.60,.67,.74),.22),regen*(1.-m));',
  ' col+=m*.10*smoothstep(.0,.03,off.y+off.x);',
  ' col*=mix(1.,.86,regen);',
  /* Sonne: Schatten der Lamellen wandern über die untere Bildhälfte */
  ' float band=smoothstep(-.25,.25,sin((uv.x*1.15+uv.y*.62)*34.+t*.22+(uMaus.x-.5)*1.5));',
  ' float boden=smoothstep(.78,.18,uv.y);',
  ' col*=mix(1.,mix(.74,1.07,band),sonne*boden*.9);',
  ' col*=mix(vec3(1.),vec3(1.07,1.01,.92),sonne);',
  /* Schnee */
  ' float fl=0.;',
  ' for(int i=0;i<4;i++){float k=float(i);float sc=7.+k*5.5;vec2 q=p*sc;q.y+=t*(.55+.22*k);q.x+=sin(t*.35+k*1.7+q.y*.25)*.35;',
  '  vec2 id=floor(q);vec2 f=fract(q)-.5;vec2 r=h22(id+k*17.3);fl+=smoothstep(.11-.012*k,.0,length(f-(r-.5)*.7))*step(.42,r.x)*(.95-.17*k);}',
  ' col=mix(col,col*vec3(.86,.93,1.04)+.05,schnee);',
  ' col=mix(col,vec3(1.),clamp(fl,0.,1.)*schnee);',
  ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function Feld(cv){
    var gl=null; try{ gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'}); }catch(e){}
    if(!gl) return null;
    function sh(typ,src){ var s=gl.createShader(typ); gl.shaderSource(s,src); gl.compileShader(s); if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){ if(W.console) console.warn('fx',gl.getShaderInfoLog(s)); return null; } return s; }
    var a=sh(gl.VERTEX_SHADER,VERT), b=sh(gl.FRAGMENT_SHADER,FRAG); if(!a||!b) return null;
    var pr=gl.createProgram(); gl.attachShader(pr,a); gl.attachShader(pr,b); gl.bindAttribLocation(pr,0,'p'); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    var U={}; ['uTex','uRes','uImg','uT','uM','uMaus'].forEach(function(n){ U[n]=gl.getUniformLocation(pr,n); });
    var self={cv:cv,gl:gl,U:U,ok:false,sicht:false,ziel:[1,0,0],ist:[1,0,0],maus:[.5,.5],bw:1,bh:1};
    var fest=cv.getAttribute('data-fest'); if(fest) self.ziel=self.ist=modus(fest);
    var img=new Image(); img.onload=function(){
      var tx=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      self.bw=img.naturalWidth; self.bh=img.naturalHeight; self.ok=true; cv.classList.add('an'); mass(self); male(self,performance.now()/1000); los();
    };
    img.src=cv.getAttribute('data-src');
    return self;
  }
  function modus(n){ return n==='regen'?[0,1,0]:n==='schnee'?[0,0,1]:[1,0,0]; }
  function mass(f){ var r=f.cv.getBoundingClientRect(), dpr=Math.min(W.devicePixelRatio||1,1.5); var w=Math.max(2,Math.round(r.width*dpr)), h=Math.max(2,Math.round(r.height*dpr)); if(f.cv.width!==w||f.cv.height!==h){ f.cv.width=w; f.cv.height=h; f.gl.viewport(0,0,w,h); } }
  function male(f,t){ var gl=f.gl,U=f.U; for(var i=0;i<3;i++) f.ist[i]+=(f.ziel[i]-f.ist[i])*.045;
    gl.uniform2f(U.uRes,f.cv.width,f.cv.height); gl.uniform2f(U.uImg,f.bw,f.bh); gl.uniform1f(U.uT,t); gl.uniform3f(U.uM,f.ist[0],f.ist[1],f.ist[2]); gl.uniform2f(U.uMaus,f.maus[0],f.maus[1]); gl.uniform1i(U.uTex,0);
    gl.drawArrays(gl.TRIANGLES,0,3); }

  var felder=[], raf=0, ruhig=!d.classList.contains('anim');
  function takt(now){ raf=0; var t=now/1000, aktiv=false; for(var i=0;i<felder.length;i++){ var f=felder[i]; if(f.ok&&f.sicht){ male(f,t); aktiv=true; } } if(aktiv&&!ruhig) raf=requestAnimationFrame(takt); }
  function los(){ if(!raf) raf=requestAnimationFrame(takt); }

  function start(){
    if(d.classList.contains('touch')){ d.classList.add('ohne-gl'); return; }
    var cvs=document.querySelectorAll('canvas[data-fx="wetter"]'); if(!cvs.length) return;
    for(var i=0;i<cvs.length;i++){ var f=Feld(cvs[i]); if(f) felder.push(f); }
    if(!felder.length){ d.classList.add('ohne-gl'); return; }
    if('IntersectionObserver' in W){ var io=new IntersectionObserver(function(es){ es.forEach(function(e){ felder.forEach(function(f){ if(f.cv===e.target){ f.sicht=e.isIntersecting; } }); }); los(); },{rootMargin:'80px'}); felder.forEach(function(f){ io.observe(f.cv); }); }
    else felder.forEach(function(f){ f.sicht=true; });
    W.addEventListener('resize',function(){ felder.forEach(function(f){ mass(f); }); los(); });
    W.addEventListener('pointermove',function(e){ felder.forEach(function(f){ f.maus=[e.clientX/W.innerWidth,1-e.clientY/W.innerHeight]; }); },{passive:true});
  }
  W.w13Wetter=function(name){ felder.forEach(function(f){ if(!f.cv.getAttribute('data-fest')) f.ziel=modus(name); }); if(ruhig){ felder.forEach(function(f){ f.ist=f.ziel.slice(); }); } los(); };
  if(document.readyState!=='loading') start(); else document.addEventListener('DOMContentLoaded',start);
})();
