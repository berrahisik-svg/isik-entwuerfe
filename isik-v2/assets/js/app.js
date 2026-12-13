(function(){
'use strict';
var d=document,H=d.documentElement,B=d.body;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
var G=window.gsap,ST=window.ScrollTrigger;
if(G&&ST)G.registerPlugin(ST);

/* ---------- Laden (einmal pro Sitzung) und Seitenwechsel-Vorhang ---------- */
function ladeLeiste(done){
  if(reduce||H.classList.contains('seen')||H.classList.contains('veiled')){done();return}
  var l=d.createElement('div');l.className='load';l.innerHTML='<span class="load__n">0</span>'+(d.querySelector('.top .logo')?d.querySelector('.top .logo').outerHTML:'');
  B.appendChild(l);var n=l.querySelector('.load__n'),o={v:0};
  try{sessionStorage.setItem('isik-seen','1')}catch(e){}
  if(!G){l.remove();done();return}
  G.to(o,{v:100,duration:1.5,ease:'power2.inOut',onUpdate:function(){n.textContent=Math.round(o.v)},onComplete:function(){
    G.to(l,{yPercent:-100,duration:1,ease:'expo.inOut',onComplete:function(){l.remove()}});setTimeout(done,350)}});
}
var veil=d.createElement('div');veil.className='veil';
if(H.classList.contains('veiled')){veil.classList.add('veil--cover');try{sessionStorage.removeItem('isik-veil')}catch(e){}
  requestAnimationFrame(function(){requestAnimationFrame(function(){veil.classList.remove('veil--cover');veil.classList.add('veil--out')})});
  setTimeout(function(){veil.className='veil'},1400)}
B.appendChild(veil);
d.addEventListener('click',function(e){
  var a=e.target.closest('a');if(!a||reduce)return;
  var u=a.getAttribute('href')||'';
  if(a.target||e.metaKey||e.ctrlKey||e.shiftKey||u.charAt(0)==='#'||u.indexOf('/isik-v2/')!==0||u.indexOf('#')>-1)return;
  e.preventDefault();try{sessionStorage.setItem('isik-veil','1')}catch(err){}
  veil.className='veil veil--in';setTimeout(function(){location.href=u},620);
});
window.addEventListener('pageshow',function(ev){if(ev.persisted)veil.className='veil'});

/* ---------- weiches Scrollen am Desktop ---------- */
var lenis=null;
if(window.Lenis&&fine&&!reduce){lenis=new Lenis({lerp:.09});if(ST)lenis.on('scroll',ST.update);
  if(G){G.ticker.add(function(t){lenis.raf(t*1000)});G.ticker.lagSmoothing(0)}else{(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
  d.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=d.querySelector(a.getAttribute('href'));if(t){e.preventDefault();lenis.scrollTo(t,{duration:1.6})}})});
}

/* ---------- Einblenden ---------- */
d.querySelectorAll('h1,h2').forEach(function(h){var ws=h.querySelectorAll('.w');ws.forEach(function(w,i){w.style.setProperty('--i',i)})});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
d.querySelectorAll('.rv,.tile,h1,h2').forEach(function(el){io.observe(el)});
setTimeout(function(){d.querySelectorAll('.rv,.tile,h1,h2').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('is-in')})},4200);

/* ---------- Cursor mit "Ansehen" ---------- */
if(fine&&!reduce){
  var c=d.createElement('div');c.className='cur';c.innerHTML='<span>Ansehen</span>';B.appendChild(c);
  var mx=innerWidth/2,my=innerHeight/2,cx=mx,cy=my;
  addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY});
  (function loop(){cx+=(mx-cx)*.2;cy+=(my-cy)*.2;c.style.transform='translate3d('+cx+'px,'+cy+'px,0)';requestAnimationFrame(loop)})();
  d.querySelectorAll('.scene__a,.tile a,.card a,.next,.list__l a').forEach(function(a){
    a.addEventListener('mouseenter',function(){c.classList.add('is-big')});a.addEventListener('mouseleave',function(){c.classList.remove('is-big')})});
  /* magnetische Knoepfe */
  d.querySelectorAll('.btn').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.25)+'px,'+((e.clientY-r.top-r.height/2)*.35)+'px)'});
    b.addEventListener('mouseleave',function(){b.style.transform=''})});
}

ladeLeiste(function(){
  var h=d.querySelector('h1');if(h)h.classList.add('is-in');
});

if(!G||!ST||reduce)return;

/* ---------- Schrift neigt sich mit dem Scroll-Tempo ---------- */
var skewEls=d.querySelectorAll('.more__n,.namen,.row__n,.zahlen__l b');
if(skewEls.length){var setS=G.quickTo(skewEls,'skewY',{duration:.5,ease:'power3'});
  ST.create({onUpdate:function(s){var v=G.utils.clamp(-7,7,s.getVelocity()/-260);setS(v)}});ST.addEventListener('scrollEnd',function(){setS(0)});}

/* ---------- A: Vollbild-Szenen, die naechste schiebt sich ueber die vorige ---------- */
var scenes=G.utils.toArray('.scene');
scenes.forEach(function(s,i){
  var im=s.querySelector('.scene__img'),h=s.querySelector('.scene__h');
  if(h&&!h.dataset.split){h.dataset.split=1;h.innerHTML=h.textContent.split(' ').map(function(w){return '<span class="wd">'+w.split('').map(function(ch){return '<span class="c">'+ch+'</span>'}).join('')+'</span>'}).join(' ')}
  G.fromTo(im,{scale:1.3,yPercent:-8},{scale:1,yPercent:0,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top top',scrub:true}});
  G.fromTo(s,{clipPath:'inset(18% 6% 0% 6%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'top 15%',scrub:true}});
  G.from(s.querySelectorAll('.c'),{yPercent:110,rotate:6,opacity:0,stagger:.025,duration:1,ease:'expo.out',scrollTrigger:{trigger:s,start:'top 45%'}});
  if(i<scenes.length-1){
    ST.create({trigger:s,start:'top top',end:'bottom top',pin:true,pinSpacing:false});
    G.to(im,{scale:.86,opacity:.35,ease:'none',scrollTrigger:{trigger:scenes[i+1],start:'top bottom',end:'top top',scrub:true}});
  }
});
var ah=d.querySelector('.ahero__h');
if(ah)G.to(ah,{yPercent:-18,opacity:.2,ease:'none',scrollTrigger:{trigger:'.ahero',start:'top top',end:'bottom top',scrub:true}});

/* ---------- C: Hero-Bild zoomt beim Scrollen heraus und folgt der Maus ---------- */
var ch=d.querySelector('.chero__img');
if(ch){G.fromTo(ch,{scale:1.18},{scale:1,ease:'none',scrollTrigger:{trigger:'.chero',start:'top top',end:'bottom top',scrub:true}});
  G.to('.chero__txt',{yPercent:-40,opacity:0,ease:'none',scrollTrigger:{trigger:'.chero',start:'30% top',end:'bottom top',scrub:true}});
  if(fine){var qx=G.quickTo(ch,'x',{duration:1.2,ease:'power3'}),qy=G.quickTo(ch,'y',{duration:1.2,ease:'power3'});
    addEventListener('mousemove',function(e){qx((e.clientX/innerWidth-.5)*-30);qy((e.clientY/innerHeight-.5)*-20)})}}
G.utils.toArray('.tile').forEach(function(t,i){G.to(t,{y:(i%2?-60:0),ease:'none',scrollTrigger:{trigger:t,start:'top bottom',end:'bottom top',scrub:true}})});

/* ---------- Fallseiten: Titelbild faehrt zurueck ---------- */
var ci=d.querySelector('.case__img');
if(ci){G.fromTo(ci,{scale:1.15},{scale:1,yPercent:12,ease:'none',scrollTrigger:{trigger:'.case__hero',start:'top top',end:'bottom top',scrub:true}})}
G.utils.toArray('.work').forEach(function(w){io.observe(w)});
var nx=d.querySelector('.next__img');
if(nx)G.fromTo(nx,{yPercent:-15},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.next',start:'top bottom',end:'bottom bottom',scrub:true}});

/* ---------- B: Bild folgt der Maus, WebGL verzieht es je nach Tempo ---------- */
var box=d.querySelector('.cursor'),rows=d.querySelectorAll('.list__l li');
if(box&&fine){
  var cv=d.createElement('canvas'),gl=cv.getContext('webgl',{premultipliedAlpha:false,alpha:true});
  var W=420,Hh=300,dpr=Math.min(devicePixelRatio,2);cv.width=W*dpr;cv.height=Hh*dpr;
  var tex={},cur=null,prev=null,mix={v:1};
  if(gl){
    box.appendChild(cv);
    var vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
    var fs='precision mediump float;varying vec2 v;uniform sampler2D a;uniform sampler2D b;uniform float m;uniform vec2 vel;uniform float t;uniform vec2 ra;uniform vec2 rb;'+
      'vec2 cover(vec2 uv,vec2 r){float s=1.4;float c=1.4;vec2 o=uv;if(r.x/r.y>s){o.x=(uv.x-.5)*(s/(r.x/r.y))+.5;}else{o.y=(uv.y-.5)*((r.x/r.y)/s)+.5;}return o;}'+
      'void main(){vec2 uv=v;float w=sin(uv.y*6.+t*2.)*.5+.5;uv.x+=vel.x*.06*(1.-uv.y)*w;uv.y+=vel.y*.04*sin(uv.x*3.14);'+
      'float sh=length(vel)*.012;vec2 ua=cover(uv,ra),ub=cover(uv,rb);'+
      'vec4 ca=vec4(texture2D(a,ua+vec2(sh,0.)).r,texture2D(a,ua).g,texture2D(a,ua-vec2(sh,0.)).b,1.);'+
      'vec4 cb=vec4(texture2D(b,ub+vec2(sh,0.)).r,texture2D(b,ub).g,texture2D(b,ub-vec2(sh,0.)).b,1.);'+
      'float k=smoothstep(0.,1.,m*1.6-uv.y*.6+sin(uv.x*9.+t*3.)*.03);gl_FragColor=mix(cb,ca,k);}';
    function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
    var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    var U=function(n){return gl.getUniformLocation(pr,n)};gl.uniform1i(U('a'),0);gl.uniform1i(U('b'),1);
    function load(src){if(tex[src])return tex[src];var t={t:gl.createTexture(),r:[1,1],ok:false};tex[src]=t;var im=new Image();im.onload=function(){gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);t.r=[im.width,im.height];t.ok=true};im.src=src;return t}
    var px=0,py=0,tx=0,ty=0,vx=0,vy=0,t0=performance.now();
    addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY});
    rows.forEach(function(r){var src=r.querySelector('img').currentSrc||r.querySelector('img').src;
      r.addEventListener('mouseenter',function(){var t=load(r.querySelector('img').currentSrc||src);if(t!==cur){prev=cur||t;cur=t;mix.v=0;G.to(mix,{v:1,duration:.8,ease:'expo.out'})}box.classList.add('is-on')})});
    d.querySelector('.list__l').addEventListener('mouseleave',function(){box.classList.remove('is-on')});
    (function draw(){var nx=px+(tx-px)*.12,ny=py+(ty-py)*.12;vx+=((nx-px)-vx)*.2;vy+=((ny-py)-vy)*.2;px=nx;py=ny;
      box.style.transform='translate3d('+(px-W/2)+'px,'+(py-Hh/2)+'px,0) rotate('+G.utils.clamp(-8,8,vx*.35)+'deg)';
      if(cur&&cur.ok){gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cur.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,(prev&&prev.ok?prev:cur).t);
        gl.uniform1f(U('m'),mix.v);gl.uniform2f(U('vel'),G.utils.clamp(-3,3,vx/12),G.utils.clamp(-3,3,vy/12));gl.uniform1f(U('t'),(performance.now()-t0)/1000);
        gl.uniform2f(U('ra'),cur.r[0],cur.r[1]);gl.uniform2f(U('rb'),(prev&&prev.ok?prev:cur).r[0],(prev&&prev.ok?prev:cur).r[1]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
      requestAnimationFrame(draw)})();
  }
}
})();
