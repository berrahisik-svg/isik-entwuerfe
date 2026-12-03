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
