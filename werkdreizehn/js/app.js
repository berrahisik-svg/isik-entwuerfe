/* app.js: Bewegung und Bedienung. Alles ist Zugabe, der Inhalt steht auch ohne. */
(function(){
  var d=document.documentElement, W=window, D=document; W.__w13=true;
  var anim=d.classList.contains('anim'), touch=d.classList.contains('touch');
  var $=function(s,c){ return (c||D).querySelector(s); }, $$=function(s,c){ return Array.prototype.slice.call((c||D).querySelectorAll(s)); };

  /* Verzögerungen und Lamellen-Nummern aus Attributen (keine Inline-Styles) */
  $$('[data-v]').forEach(function(e){ e.style.setProperty('--v',e.getAttribute('data-v')); });
  $$('.blende i').forEach(function(e){ e.style.setProperty('--i',e.getAttribute('data-i')); });

  requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('bereit'); }); });

  /* Einblenden beim Scrollen */
  var ziele=$$('[data-rein],[data-wisch]');
  if(anim&&'IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('da'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -12% 0px',threshold:.08});
    ziele.forEach(function(e){ io.observe(e); });
  } else ziele.forEach(function(e){ e.classList.add('da'); });

  /* Kopfzeile: fest nach dem Held, weg beim Runterscrollen */
  var nav=$('.nav'), fort=$('.fort'), letzt=0, held=$('.hero');
  function rolle(){
    var y=W.pageYOffset||d.scrollTop, max=d.scrollHeight-W.innerHeight;
    if(fort) fort.style.transform='scaleX('+(max>0?y/max:0)+')';
    if(nav){ var grenze=held?held.offsetHeight-90:40; nav.classList.toggle('is-fest',y>grenze); nav.classList.toggle('is-weg',y>grenze&&y>letzt+4); if(y<letzt-4) nav.classList.remove('is-weg'); }
    letzt=y;
  }
  W.addEventListener('scroll',rolle,{passive:true}); rolle();

  /* Wetter-Schalter */
  var knoepfe=$$('.wetter button');
  knoepfe.forEach(function(b){ b.addEventListener('click',function(){
    knoepfe.forEach(function(k){ k.setAttribute('aria-pressed',k===b?'true':'false'); });
    if(held) held.setAttribute('data-wetter',b.getAttribute('data-w'));
    if(W.w13Wetter) W.w13Wetter(b.getAttribute('data-w'));
  }); });

  /* Weiches Scrollen nur am Desktop */
  var lenis=null;
  if(anim&&!touch&&W.Lenis){ try{ lenis=new W.Lenis({duration:1.05,smoothWheel:true}); d.classList.add('lenis'); }catch(e){ lenis=null; } }
  var gs=W.gsap, ST=W.ScrollTrigger;
  if(gs&&ST){ gs.registerPlugin(ST); if(lenis){ lenis.on('scroll',ST.update); gs.ticker.add(function(t){ lenis.raf(t*1000); }); gs.ticker.lagSmoothing(0); } }
  else if(lenis){ (function r(t){ lenis.raf(t); requestAnimationFrame(r); })(0); }

  /* Sprungmarken */
  $$('a[href^="#"],a[href^="index.html#"]').forEach(function(a){ a.addEventListener('click',function(e){
    var id=a.getAttribute('href').split('#')[1], z=id&&D.getElementById(id); if(!z) return;
    e.preventDefault(); if(lenis) lenis.scrollTo(z,{offset:0}); else z.scrollIntoView({behavior:anim?'smooth':'auto'}); history.replaceState(null,'','#'+id);
  }); });

  if(anim&&gs&&ST){
    /* Sonne: 13 Lamellen öffnen sich beim Scrollen */
    $$('[data-lamellen]').forEach(function(b){
      var l=$$('.lam i',b); gs.set(l,{scaleY:1});
      gs.to(l,{scaleY:.1,ease:'none',stagger:{each:.035,from:'start'},scrollTrigger:{trigger:b,start:'top 82%',end:'top 12%',scrub:.6}});
    });
    /* Winter: Bild wandert langsamer als die Seite */
    $$('[data-parallax] img').forEach(function(i){ gs.fromTo(i,{yPercent:-7},{yPercent:7,ease:'none',scrollTrigger:{trigger:i.parentNode,start:'top bottom',end:'bottom top',scrub:true}}); });
    /* Ablauf: die Linie zeichnet Carport, Haus und Terrassendach */
    $$('[data-zeichnen]').forEach(function(p){ var n=p.getTotalLength(); gs.set(p,{strokeDasharray:n,strokeDashoffset:n}); gs.to(p,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:p,start:'top 85%',end:'top 30%',scrub:.5}}); });
    /* Eindrücke: am Desktop läuft die Bildspur quer, während man scrollt */
    if(!touch) $$('[data-spur]').forEach(function(s){
      var weg=function(){ return Math.max(0,s.scrollWidth-W.innerWidth); };
      gs.to(s,{x:function(){ return -weg(); },ease:'none',scrollTrigger:{trigger:s.parentNode,start:'top top',end:function(){ return '+='+weg(); },pin:true,scrub:.6,invalidateOnRefresh:true}});
    });
    /* Laufband reagiert auf das Scrolltempo */
    var band=$('.band-z'); if(band){ ST.create({onUpdate:function(self){ var v=Math.min(4,Math.abs(self.getVelocity())/600); band.style.animationDuration=(26/(1+v))+'s'; }}); }
    W.addEventListener('load',function(){ ST.refresh(); });
  }

  /* Magnetische Knöpfe (nur Maus) */
  if(anim&&!touch) $$('[data-magnet]').forEach(function(b){
    b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.28)+'px)'; });
    b.addEventListener('pointerleave',function(){ b.style.transform=''; });
  });

  /* Seitenwechsel: Lamellen schließen, dann laden */
  var blende=$('.blende');
  if(anim&&blende) $$('a[href$=".html"],a[href*=".html#"]').forEach(function(a){ a.addEventListener('click',function(e){
    var h=a.getAttribute('href'); if(e.metaKey||e.ctrlKey||a.target==='_blank') return;
    var hier=location.pathname.split('/').pop()||'index.html'; if(h.split('#')[0]===hier) return;
    e.preventDefault(); d.classList.remove('kein-auftakt'); blende.classList.add('zu'); setTimeout(function(){ location.href=h; },760);
  }); });
  W.addEventListener('pageshow',function(e){ if(e.persisted&&blende) blende.classList.remove('zu'); });

  /* Formular: im Entwurf ohne Empfänger */
  $$('[data-form]').forEach(function(f){ f.addEventListener('submit',function(e){
    e.preventDefault(); var s=$('.form-status',f), n=f.elements.name, k=f.elements.kontakt;
    if(!n.value.trim()||!k.value.trim()){ s.textContent='Bitte Name und Telefon oder E-Mail eintragen.'; (n.value.trim()?k:n).focus(); return; }
    s.textContent='Entwurf: Das Formular ist noch nicht mit einem Postfach verbunden. Es wurde nichts gesendet.';
  }); });
})();
