/* Volkan Ertas, Version 3: Verhalten der Seite. Ohne dieses Skript bleibt alles lesbar und bedienbar
   (Formulare öffnen sich dann über :target). */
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

  /* ---------- Zeilen verpacken (Abschluss-Titel) ---------- */
  $$('[data-zeilen]>span').forEach(function(z){
    var w=document.createElement('span'); w.className='w'; var i=document.createElement('span');
    while(z.firstChild) i.appendChild(z.firstChild); w.appendChild(i); z.appendChild(w);
  });
  if(anim) $$('[data-zeilen] .w>span').forEach(function(s){ gsap.set(s,{y:0,yPercent:110}); });

  /* ---------- Start: Name steigt aus seiner Grundlinie ---------- */
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('bereit','frei'); }); });

  /* ---------- Kopfzeile ---------- */
  var kopf=$('#kopf'), letztY=0, FL={ink:'dunkel',paper:'hell',sun:'orange'}, warte=false;
  function kopfLauf(){
    warte=false; var y=W.scrollY||0;
    kopf.classList.toggle('weg',y>520&&y>letztY+2);
    if(y<letztY-2||y<160) kopf.classList.remove('weg');
    kopf.classList.toggle('flaeche',y>40);
    letztY=y;
    var els=document.elementsFromPoint?document.elementsFromPoint(W.innerWidth/2,36):[];
    for(var i=0;i<els.length;i++){ if(kopf.contains(els[i])) continue; var t=els[i].closest('[data-t]'); if(t){ kopf.setAttribute('data-auf',FL[t.getAttribute('data-t')]||'hell'); break; } }
  }
  W.addEventListener('scroll',function(){ if(!warte){ warte=true; requestAnimationFrame(kopfLauf); } },{passive:true});
  W.addEventListener('resize',kopfLauf); kopfLauf();

  /* ---------- Formular-Ebenen ---------- */
  var offen=null, vorher=null;
  function ebeneAuf(el,ausloeser){
    if(offen) ebeneZu(true);
    offen=el; vorher=ausloeser||document.activeElement; el.classList.add('offen'); d.classList.add('ebene-offen'); if(lenis) lenis.stop();
    setTimeout(function(){ var f=$('input:not([type=hidden]):not(.honig),textarea',el); if(f&&!touch) f.focus({preventScroll:true}); else $('.ebene-zu',el).focus({preventScroll:true}); },60);
  }
  function ebeneZu(still){
    if(!offen) return; var el=offen; offen=null; el.classList.remove('offen'); d.classList.remove('ebene-offen'); if(lenis) lenis.start();
    if(location.hash==='#'+el.id&&history.replaceState) history.replaceState(null,'',location.pathname+location.search);
    if(!still&&vorher&&vorher.focus) vorher.focus({preventScroll:true});
  }
  $$('[data-oeffnen]').forEach(function(a){ a.addEventListener('click',function(e){ var el=document.getElementById(a.getAttribute('href').slice(1)); if(!el) return; e.preventDefault(); ebeneAuf(el,a); }); });
  $$('[data-schliessen]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); ebeneZu(); }); });
  document.addEventListener('keydown',function(e){
    if(!offen) return;
    if(e.key==='Escape'){ ebeneZu(); return; }
    if(e.key==='Tab'){ var f=$$('a[href],button,input:not([type=hidden]):not(.honig),textarea',offen).filter(function(x){ return x.offsetParent; }), i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } }
  });
  var start=location.hash&&document.getElementById(location.hash.slice(1));
  if(start&&start.hasAttribute('data-ebene')) ebeneAuf(start);

  /* ---------- Sprungmarken ---------- */
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href^="#"]:not([data-oeffnen]):not([data-schliessen])'):null; if(!a) return;
    var id=a.getAttribute('href'); if(id.length<2) return; var ziel=document.getElementById(id.slice(1)); if(!ziel||ziel.hasAttribute('data-ebene')) return;
    e.preventDefault();
    if(lenis) lenis.scrollTo(ziel,{offset:0,duration:1.4}); else ziel.scrollIntoView({behavior:anim?'smooth':'auto'});
  });

  /* ---------- Auftritte ---------- */
  function rollen(el){
    var n=+el.getAttribute('data-roll'); if(!anim){ el.textContent=n; return; }
    var o={v:0}; gsap.to(o,{v:n,duration:1.5,ease:'power3.out',onUpdate:function(){ el.textContent=Math.round(o.v); }});
  }
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; var el=en.target; io.unobserve(el); el.classList.add('da');
      if(el.hasAttribute('data-zeilen')&&anim) gsap.to($$('.w>span',el),{yPercent:0,duration:1.1,ease:'expo.out',stagger:.1});
      $$('[data-roll]',el).forEach(rollen); }); },{rootMargin:'0px 0px -12% 0px',threshold:.05});
    $$('[data-rein],[data-durch],[data-zeilen]').forEach(function(el){ io.observe(el); });
  } else { $$('[data-rein],[data-durch]').forEach(function(el){ el.classList.add('da'); }); d.classList.remove('anim'); }

  /* ---------- Prüfstand: jede offene Frage dreht die Kanzlei höher ---------- */
  var pr=$('[data-pruef]');
  if(pr){
    var fb=$$('[data-frage]',pr), pz=$('[data-pruef-zahl]',pr), pt=$('[data-pruef-text]',pr), seg=$$('.pruef-band i',pr);
    var TEXTE=['Fünf klare Antworten? Dann führen Sie Ihre Kanzlei schon wie ein Unternehmen.',
      'Eine Lücke. Genau dort verliert die Kanzlei Geld, ohne dass es jemand merkt.',
      'Die Drehzahl steigt. Sie arbeiten mehr, als die Kanzlei Ihnen zurückgibt.',
      'Roter Bereich. Die Kanzlei läuft, weil Sie sie mit eigener Kraft am Laufen halten.',
      'Roter Bereich. Die Kanzlei läuft, weil Sie sie mit eigener Kraft am Laufen halten.',
      'Begrenzer. Mehr Einsatz bringt hier keinen Meter mehr. Zeit, dass wir reden.'];
    fb.forEach(function(b){ b.addEventListener('click',function(){
      b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');
      var n=fb.filter(function(x){ return x.getAttribute('aria-pressed')==='true'; }).length;
      pz.textContent=n; pt.textContent=TEXTE[n]; seg.forEach(function(s,i){ s.classList.toggle('an',i<n); }); pr.classList.toggle('voll',n===5);
      if(anim) gsap.fromTo(pz,{yPercent:-30,opacity:.3},{yPercent:0,opacity:1,duration:.5,ease:'expo.out'});
    }); });
  }

  /* ---------- Leistungen: Gruppe zeigt ihren Satz in der freien Spalte ---------- */
  var anz=$('[data-namen-anzeige]');
  if(anz&&fein){ var grund=anz.textContent;
    $$('.namen-gruppe').forEach(function(g){
      g.addEventListener('pointerenter',function(){ anz.textContent=g.getAttribute('data-text'); });
      g.addEventListener('pointerleave',function(){ anz.textContent=grund; });
    });
  }

  /* ---------- Formulare: native Übermittlung an FormSubmit, Prüfung vorher ---------- */
  $$('[data-form]').forEach(function(form){
    var meld=$('[data-meldung]',form);
    form.addEventListener('submit',function(e){
      $$('input,textarea',form).forEach(function(f){ f.removeAttribute('aria-invalid'); });
      if(!form.checkValidity()){
        e.preventDefault(); var bad=$$(':invalid',form).filter(function(f){ return f.type!=='hidden'; });
        bad.forEach(function(f){ f.setAttribute('aria-invalid','true'); });
        meld.hidden=false; meld.textContent=$('[name=Kanzlei]',form)?'Bitte Name, Kanzlei, eine gültige E-Mail-Adresse und die Zustimmung ausfüllen.':'Bitte eine gültige E-Mail-Adresse eintragen.';
        if(bad[0]) bad[0].focus(); return;
      }
      var b=$('button[type=submit]',form); b.disabled=true; meld.hidden=false; meld.textContent='Ihre Anfrage wird gesendet …';
    });
  });

  if(!anim) return;
  gsap.registerPlugin(ScrollTrigger);

  if(!touch&&W.Lenis){
    lenis=new Lenis({lerp:.1,wheelMultiplier:.95});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t*1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* Start: beim Wegscrollen füllt sich VOLKAN mit dem Foto aus dem Büro, der Name wächst über die Kante */
  var held=$('.held'), name=$('.name');
  ScrollTrigger.create({trigger:held,start:'top top',end:'bottom top',scrub:true,onUpdate:function(s){ name.style.setProperty('--fill',clamp(s.progress*3,0,1).toFixed(3)); }});
  gsap.to('.name-z1',{scale:1.14,transformOrigin:'0% 50%',ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.name-z2',{xPercent:-6,ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom top',scrub:true}});

  /* Methode: Fotos setzen sich beim Durchfahren */
  $$('.verb').forEach(function(v){
    gsap.fromTo($('.verb-bild',v),{scale:1.14},{scale:1,ease:'none',scrollTrigger:{trigger:v,start:'top bottom',end:'bottom top',scrub:true}});
    gsap.fromTo($('.verb-text',v),{y:40,opacity:0},{y:0,opacity:1,duration:.8,ease:'expo.out',scrollTrigger:{trigger:v,start:'top 45%',toggleActions:'play none none reverse'}});
  });

  /* Plaketten kippen mit der Maus */
  if(fein){
    $$('.plakette-koerper').forEach(function(k){ var svg=$('svg',k);
      k.addEventListener('pointermove',function(e){ var r=k.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; svg.style.transform='rotateY('+(x*36).toFixed(1)+'deg) rotateX('+(-y*36).toFixed(1)+'deg)'; });
      k.addEventListener('pointerleave',function(){ svg.style.transform=''; });
    });
  }

  /* Fuß: der Name schiebt sich über die Unterkante */
  gsap.fromTo('.fuss-name',{yPercent:70},{yPercent:30,ease:'none',scrollTrigger:{trigger:'.fuss',start:'top bottom',end:'bottom bottom',scrub:true}});

  W.addEventListener('load',function(){ ScrollTrigger.refresh(); });
})();
