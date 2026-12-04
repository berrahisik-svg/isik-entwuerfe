/* Volkan Ertas, Version 4: Verhalten der Seite. Ohne dieses Skript bleibt alles lesbar und bedienbar
   (Menü-Links sind normale Sprungmarken, Formulare öffnen sich über :target). */
(function(){
  var d=document.documentElement, W=window;
  var $=function(s,c){ return (c||document).querySelector(s); }, $$=function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  W.__ve=1;
  var anim=d.classList.contains('anim')&&W.gsap&&W.ScrollTrigger;
  if(!anim) d.classList.remove('anim');
  var touch=d.classList.contains('touch');
  var fein=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var lenis=null;
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }

  /* ---------- Auftakt: nach dem Vorhang steigt der Name auf ---------- */
  var verzug=(anim&&!d.classList.contains('kein-auftakt'))?1350:0;
  setTimeout(function(){ requestAnimationFrame(function(){ d.classList.add('bereit'); }); },verzug);
  setTimeout(function(){ d.classList.add('frei'); },verzug+1100);

  /* ---------- Aussage: Wörter einzeln verpacken ---------- */
  var fuell=$('[data-fuellen]'), woerter=[];
  if(fuell){
    var txt=fuell.textContent.trim().split(/\s+/); fuell.textContent='';
    txt.forEach(function(w,i){ var s=document.createElement('span'); s.className='wort'; s.textContent=w; fuell.appendChild(s); if(i<txt.length-1) fuell.appendChild(document.createTextNode(' ')); woerter.push(s); });
  }

  /* ---------- Kopfzeile ---------- */
  var kopf=$('#kopf'), letztY=0, warte=false;
  function kopfLauf(){
    warte=false; var y=W.scrollY||0;
    if(!d.classList.contains('menue-offen')){
      kopf.classList.toggle('weg',y>620&&y>letztY+2);
      if(y<letztY-2||y<200) kopf.classList.remove('weg');
    }
    kopf.classList.toggle('flaeche',y>60);
    letztY=y;
  }
  W.addEventListener('scroll',function(){ if(!warte){ warte=true; requestAnimationFrame(kopfLauf); } },{passive:true});
  kopfLauf();

  /* ---------- Menü mit Bildvorschau ---------- */
  var mBtn=$('.kopf-menue'), menue=$('#menue'), mBild=$('[data-menue-bild]'), mAuf=false;
  function menueSetzen(auf){
    mAuf=auf; menue.classList.toggle('auf',auf); menue.setAttribute('aria-hidden',auf?'false':'true'); d.classList.toggle('menue-offen',auf);
    mBtn.setAttribute('aria-expanded',auf?'true':'false'); $('span',mBtn).textContent=auf?'Schließen':'Menü';
    if(lenis){ if(auf) lenis.stop(); else lenis.start(); }
    if(auf){ kopf.classList.remove('weg'); setTimeout(function(){ var a=$('.menue-liste a',menue); if(a) a.focus({preventScroll:true}); },120);
      if(anim) gsap.fromTo($$('.menue-liste a span',menue),{yPercent:110},{yPercent:0,duration:1,ease:'expo.out',stagger:.06,delay:.25}); }
  }
  if(mBtn&&menue){
    mBtn.addEventListener('click',function(){ menueSetzen(!mAuf); if(!mAuf) mBtn.focus(); });
    $$('.menue-liste a, .menue-fuss a',menue).forEach(function(a){ a.addEventListener('click',function(){ menueSetzen(false); }); });
    $$('[data-bild]',menue).forEach(function(a){
      var src='assets/img/'+a.getAttribute('data-bild')+'-m.webp'; var vor=new Image(); vor.src=src;
      function zeig(){ if(mBild.getAttribute('src')===src) return; mBild.style.opacity='0';
        setTimeout(function(){ mBild.src=src; mBild.style.opacity='1'; mBild.style.transform='scale(1.06)'; requestAnimationFrame(function(){ requestAnimationFrame(function(){ mBild.style.transform='scale(1)'; }); }); },220); }
      a.addEventListener('pointerenter',zeig); a.addEventListener('focus',zeig);
    });
  }

  /* ---------- Formular-Ebenen ---------- */
  var offen=null, vorher=null;
  function ebeneAuf(el,ausloeser){
    if(mAuf) menueSetzen(false);
    if(offen) ebeneZu(true);
    offen=el; vorher=ausloeser||document.activeElement; el.classList.add('offen'); d.classList.add('ebene-offen'); if(lenis) lenis.stop();
    setTimeout(function(){ var f=$('input:not([type=hidden]):not(.honig),textarea',el); if(f&&!touch) f.focus({preventScroll:true}); else $('.ebene-zu',el).focus({preventScroll:true}); },80);
  }
  function ebeneZu(still){
    if(!offen) return; var el=offen; offen=null; el.classList.remove('offen'); d.classList.remove('ebene-offen'); if(lenis) lenis.start();
    if(location.hash==='#'+el.id&&history.replaceState) history.replaceState(null,'',location.pathname+location.search);
    if(!still&&vorher&&vorher.focus) vorher.focus({preventScroll:true});
  }
  $$('[data-oeffnen]').forEach(function(a){ a.addEventListener('click',function(e){ var el=document.getElementById(a.getAttribute('href').slice(1)); if(!el) return; e.preventDefault(); ebeneAuf(el,a); }); });
  $$('[data-schliessen]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); ebeneZu(); }); });
  function falle(e,box){ var f=$$('a[href],button,input:not([type=hidden]):not(.honig),textarea',box).filter(function(x){ return x.offsetParent||x===mBtn; }), i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } }
  document.addEventListener('keydown',function(e){
    if(offen){ if(e.key==='Escape'){ ebeneZu(); return; } if(e.key==='Tab') falle(e,offen); return; }
    if(mAuf){ if(e.key==='Escape'){ menueSetzen(false); mBtn.focus(); return; }
      if(e.key==='Tab'){ var f=[mBtn].concat($$('a',menue)), i=f.indexOf(document.activeElement);
        if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } } }
  });
  var start=location.hash&&document.getElementById(location.hash.slice(1));
  if(start&&start.hasAttribute('data-ebene')) ebeneAuf(start);

  /* ---------- Sprungmarken ---------- */
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href^="#"]:not([data-oeffnen]):not([data-schliessen])'):null; if(!a) return;
    var id=a.getAttribute('href'); if(id.length<2) return; var ziel=document.getElementById(id.slice(1)); if(!ziel||ziel.hasAttribute('data-ebene')) return;
    e.preventDefault();
    setTimeout(function(){ if(lenis) lenis.scrollTo(ziel,{offset:0,duration:1.6}); else ziel.scrollIntoView({behavior:anim?'smooth':'auto'}); },0);
  });

  /* ---------- Auftritte und Zähler ---------- */
  function rollen(el){
    var n=+el.getAttribute('data-roll'), vor=el.getAttribute('data-vor')||''; if(!anim){ el.textContent=vor+n; return; }
    var o={v:0}; gsap.to(o,{v:n,duration:2,ease:'power3.out',onUpdate:function(){ el.textContent=vor+Math.round(o.v); }});
  }
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; var el=en.target; io.unobserve(el); el.classList.add('da');
      $$('[data-roll]',el).forEach(rollen); }); },{rootMargin:'0px 0px -10% 0px',threshold:.05});
    $$('[data-rein],.fuss-claim').forEach(function(el){ io.observe(el); });
    if(anim) $$('[data-roll]').forEach(function(el){ el.textContent=(el.getAttribute('data-vor')||'')+'0'; });
  } else { $$('[data-rein],.fuss-claim').forEach(function(el){ el.classList.add('da'); }); d.classList.remove('anim'); }

  /* ---------- Prüfstand: der Ring füllt sich mit jeder offenen Frage ---------- */
  var pr=$('[data-pruef]');
  if(pr){
    var fb=$$('[data-frage]',pr), pz=$('[data-pruef-zahl]',pr), pt=$('[data-pruef-text]',pr), ring=$('[data-ring]',pr);
    var TEXTE=['Fünf klare Antworten? Dann führen Sie Ihre Kanzlei schon wie ein Unternehmen.',
      'Eine Lücke. Genau dort verliert die Kanzlei Geld, ohne dass es jemand merkt.',
      'Zwei Lücken. Sie arbeiten mehr, als die Kanzlei Ihnen zurückgibt.',
      'Die Kanzlei läuft, weil Sie sie mit eigener Kraft am Laufen halten.',
      'Fast alles hängt an Ihnen. Das ist kein Unternehmen, das ist ein Arbeitsplatz.',
      'Volle Last. Mehr Einsatz bringt hier nichts mehr. Zeit, dass wir reden.'];
    fb.forEach(function(b){ b.addEventListener('click',function(){
      b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');
      var n=fb.filter(function(x){ return x.getAttribute('aria-pressed')==='true'; }).length;
      pz.textContent=n; pt.textContent=TEXTE[n]; ring.style.strokeDasharray=(n*20)+' 100'; pr.classList.toggle('voll',n===5);
      if(anim) gsap.fromTo(pz,{yPercent:-25,opacity:.2},{yPercent:0,opacity:1,duration:.6,ease:'expo.out'});
    }); });
  }

  /* ---------- Formulare: native Übermittlung an FormSubmit, Prüfung vorher ---------- */
  $$('[data-form]').forEach(function(form){
    var meld=$('[data-meldung]',form);
    form.addEventListener('submit',function(e){
      $$('input,textarea',form).forEach(function(f){ f.removeAttribute('aria-invalid'); });
      if(!form.checkValidity()){
        e.preventDefault(); var bad=$$(':invalid',form).filter(function(f){ return f.type!=='hidden'; });
        bad.forEach(function(f){ f.setAttribute('aria-invalid','true'); });
        meld.hidden=false; meld.textContent=$('[name=Kanzlei]',form)?'Bitte Name, Kanzlei, eine gültige E-Mail-Adresse und die Zustimmung ausfüllen.':'Bitte Name und eine gültige E-Mail-Adresse eintragen.';
        if(bad[0]) bad[0].focus(); return;
      }
      var b=$('button[type=submit]',form); b.disabled=true; meld.hidden=false; meld.textContent='Ihre Anfrage wird gesendet …';
    });
  });

  if(!anim) return;
  gsap.registerPlugin(ScrollTrigger);

  if(!touch&&W.Lenis){
    lenis=new Lenis({lerp:.085,wheelMultiplier:.9});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t*1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* Start: beim Wegscrollen sinkt der Inhalt, das Bild wird dunkler */
  var held=$('.held');
  gsap.to('.held-inhalt',{yPercent:-30,opacity:0,ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom 25%',scrub:true}});
  gsap.to('.held-bild',{yPercent:18,ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom top',scrub:true}});

  /* Aussage: Wort für Wort wird es hell */
  if(fuell){
    ScrollTrigger.create({trigger:fuell,start:'top 80%',end:'bottom 45%',scrub:true,onUpdate:function(s){
      var n=Math.round(s.progress*woerter.length); woerter.forEach(function(w,i){ w.classList.toggle('an',i<n); }); }});
  }

  /* Fenster: das Bild öffnet sich aus der Mitte auf volle Fläche */
  var fen=$('[data-fenster]');
  if(fen){
    var fb2=$('.fenster-bild',fen), fi=$('.fenster-bild img',fen), ft=$('.fenster-text',fen);
    var tl=gsap.timeline({scrollTrigger:{trigger:fen,start:'top top',end:'bottom bottom',scrub:true}});
    tl.fromTo(fb2,{clipPath:'inset(22% 30% 22% 30%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'power2.inOut',duration:1},0)
      .fromTo(fi,{scale:1.25},{scale:1,ease:'power2.inOut',duration:1},0)
      .fromTo(ft,{opacity:0,y:50},{opacity:1,y:0,ease:'power2.out',duration:.35},.62);
  }

  /* Phasen: waagerechte Fahrt, angeheftet (nur Desktop) */
  var ph=$('[data-phasen]'), spur=$('[data-spur]'), fort=$('[data-fort]');
  var mm=gsap.matchMedia();
  mm.add('(min-width:900px)',function(){
    function weg(){ return Math.max(0,spur.scrollWidth-W.innerWidth); }
    gsap.to(spur,{x:function(){ return -weg(); },ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:function(){ return '+='+weg(); },pin:true,scrub:true,invalidateOnRefresh:true,anticipatePin:1,
      onUpdate:function(s){ fort.style.transform='scaleX('+s.progress.toFixed(3)+')'; }}});
    $$('.phase-bild img',spur).forEach(function(img){ gsap.fromTo(img,{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:ph,start:'top top',end:function(){ return '+='+weg(); },scrub:true}}); });
  });

  /* Über mich: Porträt gleitet im Rahmen */
  $$('[data-parallax] img').forEach(function(img){
    gsap.fromTo(img,{yPercent:-12},{yPercent:0,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* Abschluss: die Wand fährt langsam ins Bild */
  gsap.fromTo('.schluss-bild img',{yPercent:-14,scale:1.08},{yPercent:0,scale:1,ease:'none',scrollTrigger:{trigger:'.schluss',start:'top bottom',end:'bottom top',scrub:true}});

  /* Angebot: großes Modell bekommt die gleiche ruhige Fahrt */
  gsap.fromTo('.modell--gross .modell-bild img',{scale:1.12},{scale:1,ease:'none',scrollTrigger:{trigger:'.modell--gross',start:'top bottom',end:'bottom top',scrub:true}});

  /* Plaketten kippen mit der Maus */
  if(fein){
    $$('.plakette-koerper').forEach(function(k){ var svg=$('svg',k);
      k.addEventListener('pointermove',function(e){ var r=k.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; svg.style.transform='rotateY('+(x*30).toFixed(1)+'deg) rotateX('+(-y*30).toFixed(1)+'deg)'; });
      k.addEventListener('pointerleave',function(){ svg.style.transform=''; });
    });
  }

  W.addEventListener('load',function(){ ScrollTrigger.refresh(); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
})();
