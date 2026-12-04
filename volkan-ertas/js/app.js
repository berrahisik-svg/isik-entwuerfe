/* Volkan Ertas: Verhalten der Seite. Ohne dieses Skript bleibt alles lesbar und bedienbar. */
(function(){
  var d=document.documentElement, W=window;
  var $=function(s,c){ return (c||document).querySelector(s); }, $$=function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  W.__ve=1;
  var anim=d.classList.contains('anim')&&W.gsap&&W.ScrollTrigger;
  if(!anim) d.classList.remove('anim');
  var touch=d.classList.contains('touch');
  var fein=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var erster=!d.classList.contains('kein-auftakt');
  var lenis=null;
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function de(n){ return Math.round(n).toLocaleString('de-DE'); }

  /* ---------- Wörter einzeln verpacken (Zeilen-Enthüllung) ---------- */
  $$('[data-zeilen]').forEach(function(el){
    var frag=document.createDocumentFragment(), letzter=null;
    if(el.getAttribute('data-zeilen')==='ganz'){ var gw=document.createElement('span'); gw.className='w w--ganz'; var gi=document.createElement('span'); while(el.firstChild) gi.appendChild(el.firstChild); gw.appendChild(gi); el.appendChild(gw); return; }
    Array.prototype.slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType===3){
        n.textContent.split(/(\s+)/).forEach(function(t){
          if(!t) return;
          if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(' ')); letzter=null; return; }
          var w=document.createElement('span'); w.className='w'; var i=document.createElement('span'); i.textContent=t; w.appendChild(i); frag.appendChild(w); letzter=i;
        });
      } else if(letzter){ letzter.appendChild(n); } else { frag.appendChild(n); }
    });
    while(el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(frag);
  });
  function zeilenRein(el,delay){
    var sp=$$('.w>span',el); if(!sp.length||!anim) return;
    gsap.to(sp,{yPercent:0,duration:1.15,ease:'expo.out',stagger:.055,delay:delay||0,overwrite:true});
  }
  if(anim) $$('[data-zeilen] .w>span').forEach(function(s){ gsap.set(s,{y:0,yPercent:112}); });

  /* ---------- Auftakt: Flagge zeichnet sich, wird Chrom, oranges Band zieht die Bühne weg ---------- */
  var startV=.2;
  function bereit(){ d.classList.add('bereit'); }
  if(anim&&erster){
    startV=1.55;
    setTimeout(bereit,1450);
    setTimeout(function(){ d.classList.add('frei'); if(W.veFx&&W.veFx.aus) W.veFx.aus($('.auftakt-chrom')); },2250);
    var az=$('[data-auftakt-zahl]'), a0=performance.now();
    (function dreh(){ var t=Math.min(1,(performance.now()-a0)/1050), e=1-Math.pow(1-t,3); az.textContent=(Math.round(e*80)*100).toLocaleString('de-DE'); if(t<1) requestAnimationFrame(dreh); })();
  } else { d.classList.add('frei'); requestAnimationFrame(function(){ requestAnimationFrame(bereit); }); }

  /* ---------- Kopfzeile: Farbe nach Fläche, ausblenden beim Runterscrollen ---------- */
  var kopf=$('#kopf'), letztY=0, FL={ink:'dunkel',paper:'hell',sun:'orange'}, warte=false;
  var lichter=$$('.schaltlicht i'), dz=$('.drehzahl');
  function kopfLauf(){
    warte=false; var y=W.scrollY||0;
    kopf.classList.toggle('weg',y>520&&y>letztY+2&&!d.classList.contains('menue-offen'));
    if(y<letztY-2||y<160) kopf.classList.remove('weg');
    kopf.classList.toggle('flaeche',y>40);
    letztY=y;
    var els=document.elementsFromPoint?document.elementsFromPoint(W.innerWidth/2,36):[];
    for(var i=0;i<els.length;i++){ if(kopf.contains(els[i])) continue; var t=els[i].closest('[data-t]'); if(t){ kopf.setAttribute('data-auf',FL[t.getAttribute('data-t')]||'dunkel'); break; } }
    var m=d.scrollHeight-W.innerHeight, p=m>0?clamp(y/m,0,1):0;
    var an=Math.round(p*lichter.length);
    lichter.forEach(function(l,k){ l.classList.toggle('an',k<an); l.classList.toggle('rot',k<an&&k>=lichter.length-3); });
    if(dz){ dz.classList.toggle('an',y>W.innerHeight*.6); dzZiel=.8+p*7.2; dzLos(); }
  }
  W.addEventListener('scroll',function(){ if(!warte){ warte=true; requestAnimationFrame(kopfLauf); } },{passive:true});
  W.addEventListener('resize',kopfLauf);

  /* ---------- Drehzahlmesser: Nadel folgt dem Fortschritt, am Ende der Begrenzer ---------- */
  var dzNadel=dz?$('[data-nadel]',dz):null, dzAnz=dz?$('[data-dz-anzeige]',dz):null, dzIst=.8, dzZiel=.8, dzRaf=0, dzKick=0;
  function dzMal(){
    dzRaf=0; var z=Math.min(8,dzZiel+dzKick); dzKick*=.94;
    dzIst+=(z-dzIst)*(anim?.12:1);
    var wert=dzIst; if(z>7.75) wert+=Math.sin(performance.now()/38)*.12;
    dzNadel.style.transform='rotate('+(-120+clamp(wert,0,8.15)*30)+'deg)';
    dzAnz.textContent=de(Math.round(clamp(wert,0,8)*10)*100);
    dz.classList.toggle('begrenzer',z>7.75);
    if(Math.abs(z-dzIst)>.004||z>7.75||dzKick>.01) dzRaf=requestAnimationFrame(dzMal);
  }
  function dzLos(){ if(dzNadel&&!dzRaf) dzRaf=requestAnimationFrame(dzMal); }
  kopfLauf();

  /* ---------- Menü ---------- */
  var menue=$('#menue'), mknopf=$('.kopf-menue'), offen=false;
  function setMenue(o){
    offen=o; menue.classList.toggle('auf',o); menue.setAttribute('aria-hidden',o?'false':'true'); d.classList.toggle('menue-offen',o);
    mknopf.setAttribute('aria-expanded',o?'true':'false'); $('span',mknopf).textContent=o?'Schließen':'Menü';
    document.body.style.overflow=o?'hidden':''; if(lenis){ if(o) lenis.stop(); else lenis.start(); }
    if(o&&anim) gsap.fromTo($$('.menue-liste a span'),{yPercent:120},{yPercent:0,duration:.85,ease:'expo.out',stagger:.055,delay:.28});
    if(o){ var a=$('.menue-liste a'); if(a&&!touch) setTimeout(function(){ a.focus({preventScroll:true}); },400); }
    else if(!touch) mknopf.focus({preventScroll:true});
  }
  mknopf.addEventListener('click',function(){ setMenue(!offen); });
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&offen) setMenue(false);
    if(e.key==='Tab'&&offen){ var f=[mknopf].concat($$('a',menue)), i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } }
  });

  /* ---------- Sprungmarken (weich mit Lenis) ---------- */
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href^="#"]'):null; if(!a) return;
    var id=a.getAttribute('href'); if(id.length<2) return; var ziel=document.getElementById(id.slice(1)); if(!ziel) return;
    e.preventDefault(); var war=offen; if(offen) setMenue(false);
    var geh=function(){ if(lenis) lenis.scrollTo(ziel,{offset:id==='#top'?0:-10,duration:1.5}); else ziel.scrollIntoView({behavior:anim?'smooth':'auto'}); if(history.replaceState) history.replaceState(null,'',id); };
    if(war) setTimeout(geh,420); else geh();
  });

  /* ---------- Auftritte beim Einscrollen ---------- */
  function zaehlen(el){
    var n=+el.getAttribute('data-zaehl'); if(!anim){ el.textContent=n; return; }
    var o={v:0}; gsap.to(o,{v:n,duration:1.6,ease:'power3.out',onUpdate:function(){ el.textContent=Math.round(o.v); }});
  }
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; var el=en.target; io.unobserve(el); el.classList.add('da');
      if(el.hasAttribute('data-zeilen')) zeilenRein(el,0);
      $$('[data-zaehl]',el).forEach(zaehlen); }); },{rootMargin:'0px 0px -12% 0px',threshold:.05});
    $$('[data-rein],[data-wisch],[data-durch],[data-faktor],[data-claim],[data-zeilen]:not([data-sofort])').forEach(function(el){ io.observe(el); });
  } else { $$('[data-rein],[data-wisch],[data-durch],[data-faktor],[data-claim]').forEach(function(el){ el.classList.add('da'); }); d.classList.remove('anim'); }
  $$('[data-sofort]').forEach(function(el,i){ zeilenRein(el,startV+i*.09); });

  /* ---------- Prüfstand: jede offene Frage dreht die Kanzlei höher ---------- */
  var P_C=function(c){ return W.Paper?W.Paper.getShaderColorFromString(c):[0,0,0,1]; };
  var pr=$('[data-pruef]');
  if(pr){
    var pn=$('[data-nadel]',pr), pa=$('[data-anzeige]',pr), pz=$('[data-pruef-zahl]'), pt=$('[data-pruef-text]'), fb=$$('[data-frage]');
    var TEXTE=['Fünf klare Antworten? Dann führen Sie Ihre Kanzlei schon wie ein Unternehmen.',
      'Die Drehzahl steigt. Sie arbeiten mehr, als die Kanzlei Ihnen zurückgibt.',
      'Die Drehzahl steigt. Sie arbeiten mehr, als die Kanzlei Ihnen zurückgibt.',
      'Roter Bereich. Die Kanzlei läuft, weil Sie sie mit eigener Kraft am Laufen halten.',
      'Roter Bereich. Die Kanzlei läuft, weil Sie sie mit eigener Kraft am Laufen halten.',
      'Begrenzer. Mehr Einsatz bringt hier keinen Meter mehr. Zeit, dass wir reden.'];
    var setz=function(){
      var n=fb.filter(function(b){ return b.getAttribute('aria-pressed')==='true'; }).length, v=n===5?8:1+n*1.35;
      pn.style.transform='rotate('+(-120+v*30)+'deg)';
      pz.textContent=n+' von 5 ohne klare Antwort'; if(n===0) pz.textContent='0 von 5';
      pt.textContent=TEXTE[n]; pr.classList.toggle('begrenzer',n===5);
      var rauch=$('.pruef-rauch'); if(rauch&&W.veFx){ W.veFx.set(rauch,{u_thickness:.2+n*.05,u_radius:.36,u_noiseScale:2.6+n*.35,u_colors:n===5?[P_C('#2a0d00'),P_C('#FC4F01')]:[P_C('#0A0A0A'),P_C(n>=3?'#7a2e0e':'#5a2a12')]}); W.veFx.speed(rauch,.45+n*.25); }
      if(anim){ var o={v:parseFloat(pa.getAttribute('data-v')||1)}; gsap.to(o,{v:v,duration:1,ease:'power2.out',onUpdate:function(){ pa.textContent=de(Math.round(o.v*10)*100); }}); pa.setAttribute('data-v',v); }
      else pa.textContent=de(v*1000);
    };
    fb.forEach(function(b){ b.addEventListener('click',function(){ var an=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed',an?'true':'false'); b.closest('li').classList.toggle('an',an); setz(); }); });
    pn.style.transform='rotate('+(-120+30)+'deg)';
  }

  /* ---------- Heißer Stuhl: Wahl heizt das Halbtonfeld auf ---------- */
  var stuhl=$('.stuhl'), sgl=stuhl?$('.fx',stuhl):null;
  $$('[data-stuhl]').forEach(function(r){ r.addEventListener('change',function(){ var h=r.getAttribute('data-stuhl')==='heiss'&&r.checked; stuhl.classList.toggle('heiss',h); if(sgl&&W.veFx) W.veFx.dither(sgl,h?'heiss':'stuhl'); }); });

  /* ---------- Uhr: Ihre Zeit auf dieser Seite ---------- */
  var uhr=$('[data-uhr]'), t0=Date.now();
  if(uhr) setInterval(function(){ var s=Math.floor((Date.now()-t0)/1000); uhr.textContent=('0'+Math.floor(s/60)).slice(-2)+':'+('0'+s%60).slice(-2); },1000);

  /* ---------- Formulare: native Übermittlung an FormSubmit, Prüfung vorher ---------- */
  $$('[data-form]').forEach(function(form){
    var meld=$('[data-meldung]',form);
    form.addEventListener('submit',function(e){
      $$('input,textarea',form).forEach(function(f){ f.removeAttribute('aria-invalid'); });
      if(!form.checkValidity()){
        e.preventDefault(); var bad=$$(':invalid',form).filter(function(f){ return f.type!=='hidden'; });
        bad.forEach(function(f){ f.setAttribute('aria-invalid','true'); });
        meld.hidden=false; meld.textContent=form.classList.contains('stuhl-form')?'Bitte eine gültige E-Mail-Adresse eintragen.':'Bitte Name, Kanzlei, eine gültige E-Mail-Adresse und die Zustimmung ausfüllen.';
        if(bad[0]) bad[0].focus(); return;
      }
      var b=$('button[type=submit]',form); b.disabled=true; meld.hidden=false; meld.textContent='Ihre Anfrage wird gesendet …';
      if(b.hasAttribute('data-start')){ dzKick=8; dzLos(); }
    });
  });

  if(!anim) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Weiches Scrollen (nur Desktop) ---------- */
  if(!touch&&W.Lenis){
    lenis=new Lenis({lerp:.1,wheelMultiplier:.95});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t*1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Magnetische Knöpfe ---------- */
  if(fein){
    $$('[data-magnet]').forEach(function(b){
      b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.2,y:(e.clientY-r.top-r.height/2)*.3,duration:.4,ease:'power3'}); });
      b.addEventListener('pointerleave',function(){ gsap.to(b,{x:0,y:0,duration:.7,ease:'expo.out'}); });
    });
  }

  /* ---------- Start: Volkan tritt beim Scrollen näher, Titel weicht ---------- */
  var held=$('.held');
  gsap.to('.held-titel',{yPercent:-18,ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.held-buehne',{yPercent:8,scale:1.05,transformOrigin:'50% 100%',ease:'none',scrollTrigger:{trigger:held,start:'top top',end:'bottom top',scrub:true}});

  /* ---------- Objekte schweben mit dem Scrollen ---------- */
  $$('[data-schweb]').forEach(function(el){
    var n=+el.getAttribute('data-schweb')||10, sec=el.closest('section');
    gsap.fromTo(el,{yPercent:-n,rotation:-n*.45},{yPercent:n,rotation:n*.35,ease:'none',scrollTrigger:{trigger:sec,start:'top bottom',end:'bottom top',scrub:true}});
  });
  /* Handschuh: der Schlag kommt mit dem Scrollen */
  $$('[data-schlag]').forEach(function(el){
    var sec=el.closest('section');
    gsap.fromTo(el,{xPercent:70,yPercent:10,rotation:22,scale:.78},{xPercent:0,yPercent:0,rotation:-5,scale:1,ease:'power3.in',scrollTrigger:{trigger:sec,start:'top 85%',end:'top 18%',scrub:.4}});
    gsap.fromTo($('.mega--voll',sec),{x:0},{x:-14,ease:'power4.out',scrollTrigger:{trigger:sec,start:'top 22%',end:'top 8%',scrub:.3}});
  });
  /* Faktor: schaltet beim Einscrollen von ×1 auf ×5 */
  var gz=$('[data-gang-zahl]');
  if(gz) ScrollTrigger.create({trigger:'.faktor',start:'top 85%',end:'top 35%',onUpdate:function(s){ gz.textContent=1+Math.round(s.progress*4); },onLeave:function(){ gz.textContent='5'; }});
  /* Faktor ×5 */
  gsap.fromTo('.faktor b',{rotation:-6},{rotation:3,ease:'none',scrollTrigger:{trigger:'.ergebnis',start:'top bottom',end:'bottom top',scrub:true}});
  /* Wand und Bilder: leichte Parallaxe */
  $$('.brennt-bild img,.strasse-wand img').forEach(function(img){
    gsap.fromTo(img,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* ---------- Fahrbahn: Mittellinie läuft mit ---------- */
  var fb2=$('[data-fahrbahn]');
  if(fb2) ScrollTrigger.create({trigger:fb2,start:'top bottom',end:'bottom top',onUpdate:function(s){ fb2.style.setProperty('--fahrt',(s.progress*640).toFixed(1)+'px'); }});

  /* ---------- Vier Gänge: Scroll schaltet von 1 bis 4 ---------- */
  var lauf=$('[data-gaenge]'), mmGang=W.matchMedia('(min-width:1000px)');
  if(lauf&&!touch){
    var items=$$('.gaenge-liste li',lauf), kugel=$('[data-kugel]',lauf), knauf=$('.objekt--knauf',lauf), fort=$$('.gaenge-fort i',lauf), akt=-1;
    var K=[[0,62,38],[.17,62,38],[.3,62,162],[.42,62,162],[.47,62,100],[.53,138,100],[.58,138,38],[.67,138,38],[.8,138,162],[1,138,162]];
    var weich=function(x){ return x*x*(3-2*x); };
    var pos=function(p){ for(var i=1;i<K.length;i++){ if(p<=K[i][0]){ var a=K[i-1], b=K[i], t=weich((p-a[0])/Math.max(1e-4,b[0]-a[0])); return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; } } return [138,162]; };
    var ROT=[-7,5,-3,6];
    var knaufRot=gsap.quickTo(knauf,'rotation',{duration:.9,ease:'expo.out'});
    var setGang=function(p){
      var xy=pos(p); kugel.setAttribute('cx',xy[0].toFixed(1)); kugel.setAttribute('cy',xy[1].toFixed(1));
      var g=Math.min(3,Math.floor(p*4));
      fort.forEach(function(f,i){ f.style.setProperty('--f',clamp(p*4-i,0,1).toFixed(3)); });
      if(g!==akt){ items.forEach(function(li,i){ li.classList.toggle('an',i===g); li.classList.toggle('war',i<g); }); knaufRot(ROT[g]); akt=g; }
    };
    ScrollTrigger.create({trigger:lauf,start:'top top',end:'bottom bottom',onUpdate:function(s){ if(mmGang.matches) setGang(s.progress); }});
    gsap.fromTo(knauf,{yPercent:12,scale:.9},{yPercent:0,scale:1,ease:'none',scrollTrigger:{trigger:lauf,start:'top bottom',end:'top top',scrub:true}});
  }

  /* ---------- Stuhl und Uhr ---------- */
  gsap.fromTo('.objekt--sessel',{xPercent:18,rotation:4},{xPercent:0,rotation:0,ease:'none',scrollTrigger:{trigger:'.stuhl',start:'top bottom',end:'center center',scrub:true}});
  gsap.fromTo('.stuhl-volkan',{xPercent:-14},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.stuhl',start:'top bottom',end:'center center',scrub:true}});

  /* ---------- Riffelglas wird beim Einscrollen klar ---------- */
  $$('[data-klar]').forEach(function(fig){
    ScrollTrigger.create({trigger:fig,start:'top 95%',end:'center 55%',onUpdate:function(s){ var k=1-s.progress; if(W.veFx) W.veFx.set(fig,{u_distortion:.95*k,u_blur:.3*k,u_size:.42+.3*(1-k),u_highlights:.12*k,u_shadows:.25*k}); fig.classList.toggle('klar',s.progress>.985); }});
  });

  /* ---------- Tempo: schnelles Scrollen neigt die großen Titel ---------- */
  if(!touch){
    var neig={v:0}, neigSetz=gsap.quickSetter('.mega,.leitsaetze p','skewY','deg'), clampS=gsap.utils.clamp(-6,6);
    ScrollTrigger.create({onUpdate:function(s){ var v=clampS(s.getVelocity()/-320); if(Math.abs(v)>Math.abs(neig.v)){ neig.v=v; gsap.to(neig,{v:0,duration:.8,ease:'power3',overwrite:true,onUpdate:function(){ neigSetz(neig.v); }}); } }});
  }

  /* ---------- Zeiger und Plaketten (Desktop) ---------- */
  if(fein){
    var zg=$('.zeiger');
    if(zg){ var zx=gsap.quickTo(zg,'x',{duration:.25,ease:'power3'}), zy=gsap.quickTo(zg,'y',{duration:.25,ease:'power3'});
      W.addEventListener('pointermove',function(e){ zx(e.clientX); zy(e.clientY); zg.classList.add('da'); },{passive:true});
      document.addEventListener('pointerover',function(e){ zg.classList.toggle('gross',!!(e.target.closest&&e.target.closest('a,button,label,input,textarea,.plakette'))); }); }
    $$('.plakette-koerper').forEach(function(k){ var svg=$('svg',k);
      k.addEventListener('pointermove',function(e){ var r=k.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; svg.style.transform='rotateY('+(x*34).toFixed(1)+'deg) rotateX('+(-y*34).toFixed(1)+'deg)'; });
      k.addEventListener('pointerleave',function(){ svg.style.transform=''; });
    });
  }
  /* Start: Volkan und Rahmen folgen dem Zeiger (Tiefe) */
  if(fein){
    var hv=$('.held-volkan'), hr=$('.held-rahmen'), ziel={x:0,y:0}, ist={x:0,y:0}, hraf=0;
    var hlauf=function(){ ist.x+=(ziel.x-ist.x)*.06; ist.y+=(ziel.y-ist.y)*.06; hv.style.translate=(ist.x*-26).toFixed(2)+'px 0'; hr.style.translate=(ist.x*18).toFixed(2)+'px '+(ist.y*12).toFixed(2)+'px'; hraf=(Math.abs(ziel.x-ist.x)+Math.abs(ziel.y-ist.y)>.001)?requestAnimationFrame(hlauf):0; };
    held.addEventListener('pointermove',function(e){ ziel.x=e.clientX/W.innerWidth-.5; ziel.y=e.clientY/W.innerHeight-.5; if(!hraf) hraf=requestAnimationFrame(hlauf); });
  }
  /* Menü: Wörter drehen kurz durch wie ein Zählwerk */
  var ZEICHEN='ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
  $$('.menue-liste a span').forEach(function(sp){ var echt=sp.textContent, lauf=0;
    sp.parentNode.addEventListener('pointerenter',function(){ if(!fein) return; cancelAnimationFrame(lauf); var t0=performance.now();
      (function dreh(){ var p=Math.min(1,(performance.now()-t0)/420), n=Math.floor(p*echt.length);
        sp.textContent=echt.split('').map(function(c,i){ return i<n||c===' '?c:ZEICHEN[(Math.random()*ZEICHEN.length)|0]; }).join('');
        if(p<1) lauf=requestAnimationFrame(dreh); else sp.textContent=echt; })(); });
  });
  /* Plaketten drehen sich beim Scrollen leicht */
  gsap.utils.toArray('.plakette-svg').forEach(function(svg,i){ gsap.fromTo(svg.parentNode,{rotation:-8+i*3},{rotation:8-i*3,ease:'none',scrollTrigger:{trigger:'.plaketten',start:'top bottom',end:'bottom top',scrub:true}}); });

  W.addEventListener('load',function(){ ScrollTrigger.refresh(); });
})();
