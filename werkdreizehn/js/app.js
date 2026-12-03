/* werkdreizehn: Verhalten der Seite. Ohne dieses Skript bleibt alles lesbar. */
(function(){
  var d=document.documentElement, W=window;
  var $=function(s,c){ return (c||document).querySelector(s); }, $$=function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  W.__w13=1;
  var anim=d.classList.contains('anim')&&W.gsap&&W.ScrollTrigger;
  if(!anim) d.classList.remove('anim');
  var touch=d.classList.contains('touch');
  var fein=W.matchMedia&&W.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var vonNav=d.classList.contains('von-nav'), erster=!d.classList.contains('kein-auftakt')&&!vonNav;
  var lenis=null;
  function de(n,st){ return n.toLocaleString('de-DE',{minimumFractionDigits:st||0,maximumFractionDigits:st||0}); }

  /* ---------- Wörter einzeln verpacken (Zeilen-Enthüllung) ---------- */
  $$('[data-zeilen]').forEach(function(el){
    var frag=document.createDocumentFragment(), letzter=null;
    Array.prototype.slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType===3){
        n.textContent.split(/(\s+)/).forEach(function(t){
          if(!t) return;
          if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(' ')); return; }
          var w=document.createElement('span'); w.className='w'; var i=document.createElement('span'); i.textContent=t; w.appendChild(i); frag.appendChild(w); letzter=i;
        });
      } else if(letzter){ letzter.appendChild(n); } else { frag.appendChild(n); }
    });
    while(el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(frag);
  });

  /* ---------- Seitenwechsel: Halbton-Schleier (Originkit swirl-flow) ---------- */
  var varB=d.classList.contains('var-b'), fxv=(anim&&W.w13Fx&&!varB)?W.w13Fx.veil():null, geht=false;
  function frei(){ d.classList.add('frei'); }
  if(vonNav){
    if(fxv){ fxv.set(1); requestAnimationFrame(function(){ requestAnimationFrame(function(){ frei(); fxv.run(1,0,.95); }); }); }
    else frei();
  }
  function wechsel(ziel){
    if(geht) return; geht=true;
    try{ sessionStorage.setItem('w13-nav','1'); }catch(e){}
    var los=function(){ W.location.href=ziel; };
    if(fxv){ if(lenis) lenis.stop(); fxv.run(0,1,.6,los); } else if(varB&&anim){ d.classList.add('geht'); setTimeout(los,560); } else los();
  }
  W.w13Wechsel=wechsel;
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href]'):null;
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button||a.target||a.hasAttribute('download')) return;
    var h=a.getAttribute('href');
    if(/^(#|mailto:|tel:|https?:|\/\/)/.test(h)) return;
    if(a.pathname===W.location.pathname&&a.hash){ return; }
    e.preventDefault(); wechsel(a.href);
  });
  W.addEventListener('pageshow',function(ev){ if(ev.persisted){ geht=false; d.classList.remove('geht'); if(fxv) fxv.off(); try{ sessionStorage.removeItem('w13-nav'); }catch(e){} if(lenis) lenis.start(); } });

  /* ---------- Kopfzeile: Farbe nach Fläche, ausblenden beim Runterscrollen ---------- */
  var kopf=$('#kopf'), letztY=0, HELL={paper:1,sky:1,snow:1,sun:1}, warte=false;
  function kopfLauf(){
    warte=false; var y=W.scrollY||0;
    kopf.classList.toggle('weg',y>500&&y>letztY+2);
    if(y<letztY-2||y<160) kopf.classList.remove('weg');
    letztY=y;
    var els=document.elementsFromPoint?document.elementsFromPoint(W.innerWidth/2,34):[];
    for(var i=0;i<els.length;i++){ if(kopf.contains(els[i])) continue; var t=els[i].closest('[data-t]'); if(t){ kopf.setAttribute('data-auf',HELL[t.getAttribute('data-t')]?'hell':'dunkel'); break; } }
    var f=$('.fort i'); if(f){ var m=d.scrollHeight-W.innerHeight; f.style.transform='scaleX('+(m>0?y/m:0)+')'; }
  }
  W.addEventListener('scroll',function(){ if(!warte){ warte=true; requestAnimationFrame(kopfLauf); } },{passive:true});
  W.addEventListener('resize',kopfLauf); kopfLauf();

  /* ---------- Menü ---------- */
  var menue=$('#menue'), mknopf=$('.kopf-menue'), mbild=$('.menue-bild img'), offen=false;
  function setMenue(o){
    offen=o; menue.classList.toggle('auf',o); menue.setAttribute('aria-hidden',o?'false':'true'); d.classList.toggle('menue-offen',o);
    mknopf.setAttribute('aria-expanded',o?'true':'false'); $('span',mknopf).textContent=o?'Schließen':'Menü';
    document.body.style.overflow=o?'hidden':''; if(lenis){ if(o) lenis.stop(); else lenis.start(); }
    if(o&&anim) gsap.fromTo($$('.menue-liste a'),{yPercent:120,opacity:0},{yPercent:0,opacity:1,duration:.8,ease:'expo.out',stagger:.045,delay:.25});
    if(o&&!touch){ var a=$('.menue-liste a'); if(a) setTimeout(function(){ a.focus({preventScroll:true}); },350); } else if(!touch) mknopf.focus({preventScroll:true});
  }
  mknopf.addEventListener('click',function(){ setMenue(!offen); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&offen) setMenue(false); });
  $$('.menue-liste a').forEach(function(a){
    var zeig=function(){ var b=a.getAttribute('data-bild'); if(mbild&&b){ mbild.style.opacity=0; setTimeout(function(){ mbild.src='assets/img/'+b+'-k.webp'; mbild.style.opacity=1; },160); } };
    a.addEventListener('mouseenter',zeig); a.addEventListener('focus',zeig);
  });

  /* ---------- Auftritte ---------- */
  function zeilenRein(el,delay){
    var sp=$$('.w>span',el); if(!sp.length) return;
    if(anim) gsap.to(sp,{yPercent:0,duration:1.15,ease:'expo.out',stagger:.05,delay:delay||0,overwrite:true});
  }
  if(anim) $$('[data-zeilen] .w>span').forEach(function(s){ gsap.set(s,{y:0,yPercent:112}); });
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; var el=en.target; io.unobserve(el); el.classList.add('da'); if(el.hasAttribute('data-zeilen')) zeilenRein(el,0); }); },{rootMargin:'0px 0px -12% 0px',threshold:.05});
    $$('[data-rein],[data-wisch],[data-zeilen]:not([data-sofort])').forEach(function(el){ io.observe(el); });
  } else { $$('[data-rein],[data-wisch]').forEach(function(el){ el.classList.add('da'); }); d.classList.remove('anim'); }
  var startV=erster?1.15:(vonNav?.55:.25);
  $$('[data-sofort]').forEach(function(el){ zeilenRein(el,startV); });
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add('bereit'); }); });

  /* ---------- Wetter-Schalter im Startbild ---------- */
  var held=$('.held[data-wetter]'), wk=$$('.held .wetter button');
  wk.forEach(function(b){ b.addEventListener('click',function(){
    wk.forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
    var w=b.getAttribute('data-w'); if(held) held.setAttribute('data-wetter',w); if(W.w13Wetter) W.w13Wetter(w);
  }); });

  /* ---------- Wahlgruppen (Glasart, kalt/warm, Schneeart) ---------- */
  $$('[data-wahl]').forEach(function(g){
    var name=g.getAttribute('data-wahl'), bs=$$('button',g);
    bs.forEach(function(b){ b.addEventListener('click',function(){
      var v=b.getAttribute('data-v'); bs.forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
      var z=$('[data-ziel="'+name+'"]'); if(z) z.setAttribute('data-zustand',v);
      $$('[data-fuer="'+name+'"]').forEach(function(t){ t.classList.toggle('an',t.getAttribute('data-zeig')===v); });
      document.dispatchEvent(new CustomEvent('w13-wahl',{detail:{name:name,v:v}}));
    }); });
  });

  /* ---------- Lamellen-Regler ---------- */
  var lw=$('[data-lamw]');
  if(lw){
    var li=$$('.lamdach-reihe i'), ls=$$('.lamdach-schatten i'), lo=$('#lamo');
    var lauf=function(){ var g=+lw.value, s=Math.max(.08,Math.cos(g*Math.PI/180));
      li.forEach(function(i){ i.style.setProperty('--w',g+'deg'); }); ls.forEach(function(i){ i.style.setProperty('--s',s); });
      lo.textContent=g<12?'geschlossen':g<40?'leicht geöffnet':g<70?'halb offen':'ganz offen'; };
    lw.addEventListener('input',lauf); lauf();
  }

  /* ---------- Schneelast-Rechner ---------- */
  var sh=$('[data-schh]');
  if(sh){
    var DICHTE={neu:100,alt:250,nass:400}, art='neu', sz=$('[data-ziel="schnee"]'), sk=$('[data-schnee-kg]'), so=$('#scho');
    var rech=function(){ var h=+sh.value; so.textContent=h+' cm'; sk.textContent=de(Math.round(h/100*DICHTE[art]*18)); sz.style.setProperty('--h',h); };
    sh.addEventListener('input',rech); document.addEventListener('w13-wahl',function(e){ if(e.detail.name==='schnee'){ art=e.detail.v; rech(); } }); rech();
  }

  /* ---------- Eindrücke filtern ---------- */
  var fil=$('[data-filter]');
  if(fil){ var fb=$$('button',fil), figs=$$('[data-wand] figure');
    fb.forEach(function(b){ b.addEventListener('click',function(){ var v=b.getAttribute('data-v');
      fb.forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
      figs.forEach(function(f){ var an=v==='alle'||f.getAttribute('data-art')===v; f.classList.toggle('aus',!an); if(an){ f.classList.add('da'); var w=$('[data-wisch]',f); if(w) w.classList.add('da'); } });
      if(anim){ gsap.fromTo(figs.filter(function(f){ return !f.classList.contains('aus'); }),{opacity:0,y:30},{opacity:1,y:0,duration:.7,ease:'expo.out',stagger:.05,clearProps:'opacity,transform'}); ScrollTrigger.refresh(); }
    }); });
  }

  /* ---------- Dach-Planer ---------- */
  var pl=$('[data-planer]');
  if(pl){
    var svg=$('[data-skizze]'), NAMEN={lamelle:'Lamellendach',glas:'Glasdach',carport:'Carport',winter:'Wintergarten'};
    var zeichne=function(){
      var art=pl.art.value, haus=pl.stand.value==='haus', B=+pl.b.value, T=+pl.t.value;
      var s=Math.min(74,560/((B+T)*.866),300/((B+T)*.5+3.6));
      var P=function(x,y,z){ return [(320+((x-B/2)-(y-T/2))*.866*s).toFixed(1),(318+((x-B/2)+(y-T/2))*.5*s-z*s).toFixed(1)]; };
      var poly=function(pts,attr){ return '<polygon points="'+pts.map(function(p){ return p.join(','); }).join(' ')+'" '+attr+'/>'; };
      var line=function(a,b,attr){ return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attr+'/>'; };
      var hB=2.75, hF=2.3, ink='#0B1524', o='';
      var pf='stroke="'+ink+'" stroke-width="'+(s*.13).toFixed(1)+'" stroke-linecap="square"';
      if(haus) o+=poly([P(-.8,0,0),P(B+.8,0,0),P(B+.8,0,3.5),P(-.8,0,3.5)],'fill="#D9E3EA"');
      o+=poly([P(0,0,0),P(B,0,0),P(B,T,0),P(0,T,0)],'fill="#EDF1F4" stroke="#b8c6d2" stroke-width="1.5"');
      if(!haus){ o+=line(P(0,0,0),P(0,0,hB),pf)+line(P(B,0,0),P(B,0,hB),pf); }
      if(art==='winter'){ var gw='fill="#9fc4e0" fill-opacity=".32" stroke="'+ink+'" stroke-width="2"';
        o+=poly([P(0,0,0),P(0,T,0),P(0,T,hF),P(0,0,hB)],gw); }
      var dach=[P(0,0,hB),P(B,0,hB),P(B,T,hF),P(0,T,hF)];
      var fuell=art==='carport'?'fill="#12213A"':art==='lamelle'?'fill="#F4B81C" fill-opacity=".25"':'fill="#9fc4e0" fill-opacity=".45"';
      o+=poly(dach,fuell+' stroke="'+ink+'" stroke-width="4" stroke-linejoin="miter"');
      var i,n;
      if(art==='lamelle'){ for(i=1;i<=13;i++){ var y=T*i/14, z=hB+(hF-hB)*i/14; o+=line(P(0,y,z),P(B,y,z),'stroke="'+ink+'" stroke-width="'+Math.max(2,s*.09).toFixed(1)+'"'); } }
      else if(art!=='carport'){ n=Math.max(2,Math.round(B)); for(i=1;i<n;i++){ var x=B*i/n; o+=line(P(x,0,hB),P(x,T,hF),'stroke="'+ink+'" stroke-width="2"'); } }
      if(art==='winter'){ o+=poly([P(B,0,0),P(B,T,0),P(B,T,hF),P(B,0,hB)],gw)+poly([P(0,T,0),P(B,T,0),P(B,T,hF),P(0,T,hF)],gw);
        n=Math.max(2,Math.round(B)); for(i=1;i<n;i++){ var xx=B*i/n; o+=line(P(xx,T,0),P(xx,T,hF),'stroke="'+ink+'" stroke-width="2"'); } }
      o+=line(P(0,T,0),P(0,T,hF),pf)+line(P(B,T,0),P(B,T,hF),pf);
      var tx='font-family="Jost,sans-serif" font-weight="700" font-size="22" fill="'+ink+'"';
      var m1=P(B/2,T+.9,0), m2=P(B+.9,T/2,0);
      o+='<text x="'+m1[0]+'" y="'+(+m1[1]+16)+'" text-anchor="end" '+tx+'>'+de(B,1)+' m</text><text x="'+m2[0]+'" y="'+(+m2[1]+16)+'" '+tx+'>'+de(T,1)+' m</text>';
      svg.innerHTML=o;
      $('#pbo').textContent=de(B,1)+' m'; $('#pto').textContent=de(T,1)+' m';
      $('[data-flaeche]').textContent=de(B*T,1);
      var z=NAMEN[art]+(haus?' an der Hauswand':', freistehend')+', '+de(B,1)+' m breit und '+de(T,1)+' m tief.';
      $('[data-zus]').textContent=z; return {text:z,art:art};
    };
    pl.addEventListener('input',zeichne); pl.addEventListener('change',zeichne); zeichne();
    pl.addEventListener('submit',function(e){ e.preventDefault(); var r=zeichne();
      try{ sessionStorage.setItem('w13-plan',JSON.stringify({text:r.text+' Dachfläche rund '+$('[data-flaeche]').textContent+' m².',art:r.art})); }catch(er){}
      wechsel('kontakt.html'); });
  }

  /* ---------- Formular ---------- */
  var form=$('[data-form]');
  if(form){
    try{ var plan=JSON.parse(sessionStorage.getItem('w13-plan')||'null');
      if(plan){ var u=$('[data-uebernahme]'); u.hidden=false; u.textContent='Aus dem Konfigurator übernommen: '+plan.text; form.text.value=plan.text; if(plan.bild&&/^data:image\/jpeg/.test(plan.bild)){ var pb=$('[data-planbild]'); pb.src=plan.bild; pb.hidden=false; } if(plan.fotos&&plan.fotos.length){ var pf=document.createElement('div'); pf.className='planfotos breit'; plan.fotos.slice(0,3).forEach(function(d){ if(/^data:image\/jpeg/.test(d)){ var i=new Image(); i.src=d; i.alt='Baustellenbild'; pf.appendChild(i); } }); u.parentNode.insertBefore(pf,u.nextSibling.nextSibling); }
        var MAP={lamelle:'Terrassendach',glas:'Glasdach',carport:'Carport',winter:'Wintergarten'}; if(MAP[plan.art]) form.art.value=MAP[plan.art]; }
    }catch(er){}
    form.addEventListener('submit',function(e){ var m=$('[data-meldung]'); m.hidden=false;
      if(!form.checkValidity()){ e.preventDefault(); m.textContent='Bitte Name, E-Mail und die Zustimmung zum Datenschutz ausfüllen.'; var f=$(':invalid',form); if(f) f.focus(); return; }
      try{ var p=JSON.parse(sessionStorage.getItem('w13-plan')||'null'), kd=$('[data-konfdatei]');
        if(p&&kd&&W.DataTransfer){ var dt=new DataTransfer(), liste=[]; if(p.bild) liste.push(p.bild); (p.fotos||[]).slice(0,3).forEach(function(x){ liste.push(x); });
          liste.forEach(function(u,i){ if(!/^data:image\/jpeg;base64,/.test(u)) return; var b=atob(u.split(',')[1]), a=new Uint8Array(b.length); for(var k=0;k<b.length;k++) a[k]=b.charCodeAt(k); dt.items.add(new File([a],(i===0&&p.bild?'konfiguration':'baustelle-'+i)+'.jpg',{type:'image/jpeg'})); });
          if(dt.files.length) kd.files=dt.files; }
      }catch(er){}
      form.querySelector('button[type=submit]').disabled=true; m.textContent='Ihre Anfrage wird gesendet …'; });
  }

  if(!anim) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Weiches Scrollen (nur Desktop) ---------- */
  if(!touch&&W.Lenis){
    lenis=new Lenis({lerp:.1,wheelMultiplier:.95});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){ lenis.raf(t*1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Zeiger und schwebendes Bild ---------- */
  if(fein){
    var zg=$('.zeiger'), zt=$('span',zg), zx=gsap.quickTo(zg,'x',{duration:.35,ease:'power3'}), zy=gsap.quickTo(zg,'y',{duration:.35,ease:'power3'});
    var sw=$('.schweb'), swi=sw?$('img',sw):null, sx=sw?gsap.quickTo(sw,'x',{duration:.6,ease:'power3'}):null, sy=sw?gsap.quickTo(sw,'y',{duration:.6,ease:'power3'}):null;
    W.addEventListener('pointermove',function(e){ zx(e.clientX); zy(e.clientY); if(sx){ sx(e.clientX); sy(e.clientY); } },{passive:true});
    $$('[data-zeiger]').forEach(function(el){
      el.addEventListener('pointerenter',function(){ zt.textContent=el.getAttribute('data-zeiger'); gsap.to(zg,{scale:1,opacity:1,duration:.45,ease:'expo.out'}); });
      el.addEventListener('pointerleave',function(){ gsap.to(zg,{scale:0,opacity:0,duration:.3}); });
    });
    W.addEventListener('scroll',function(){ gsap.to(zg,{scale:0,opacity:0,duration:.25,overwrite:true}); },{passive:true});
    $$('[data-liste] a').forEach(function(a){
      a.addEventListener('pointerenter',function(){ swi.src='assets/img/'+a.getAttribute('data-bild')+'-k.webp'; sw.classList.add('an'); });
      a.addEventListener('pointerleave',function(){ sw.classList.remove('an'); });
    });
    $$('[data-magnet]').forEach(function(b){
      b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.22,y:(e.clientY-r.top-r.height/2)*.3,duration:.4,ease:'power3'}); });
      b.addEventListener('pointerleave',function(){ gsap.to(b,{x:0,y:0,duration:.7,ease:'elastic.out(1,.5)'}); });
    });
  }

  /* ---------- Szenen ---------- */
  var hb=$('.held-bild img');
  if(hb){ gsap.fromTo(hb,{scale:1.16},{scale:1,duration:2.4,ease:'power2.out',delay:erster?.6:0});
    gsap.to('.held-bild',{yPercent:14,ease:'none',scrollTrigger:{trigger:'.held',start:'top top',end:'bottom top',scrub:true}}); }

  $$('[data-band]').forEach(function(sp){
    var tw=gsap.to(sp,{xPercent:-50,duration:30,ease:'none',repeat:-1});
    ScrollTrigger.create({onUpdate:function(self){ var v=Math.min(6,1+Math.abs(self.getVelocity())/500); gsap.to(tw,{timeScale:v,duration:.3,overwrite:true}); gsap.to(tw,{timeScale:1,duration:1.2,delay:.3}); }});
  });

  var mm=gsap.matchMedia();
  mm.add('(min-width:861px)',function(){
    $$('[data-stapel]').forEach(function(st){ var ks=$$('.karte',st);
      ks.forEach(function(k,i){ if(i===ks.length-1) return;
        gsap.to(k,{scale:.88,yPercent:-4,ease:'none',scrollTrigger:{trigger:ks[i+1],start:'top bottom',end:'top top',scrub:true}}); });
      ks.forEach(function(k){ var w=$('.karte-wort',k), b=$('.karte-bild img',k);
        gsap.from(w,{xPercent:-14,ease:'none',scrollTrigger:{trigger:k,start:'top bottom',end:'top top',scrub:true}});
        if(b) gsap.fromTo(b,{scale:1.25},{scale:1,ease:'none',scrollTrigger:{trigger:k,start:'top bottom',end:'top top',scrub:true}}); });
    });
    if(!touch) $$('[data-spur]').forEach(function(wr){ var sp=$('.spur',wr), sec=wr.closest('.fl');
      var weg=function(){ return Math.max(0,sp.scrollWidth-wr.clientWidth); };
      gsap.to(sp,{x:function(){ return -weg(); },ease:'none',scrollTrigger:{trigger:wr,start:'center center',end:function(){ return '+='+weg(); },pin:sec,scrub:.6,invalidateOnRefresh:true,anticipatePin:1}});
    });
  });

  $$('[data-lam]').forEach(function(l){
    gsap.to($$('.lam-reihe i',l),{scaleY:.07,ease:'none',stagger:.04,scrollTrigger:{trigger:l,start:'top 78%',end:'center 42%',scrub:.6}});
    gsap.fromTo($('img',l),{scale:1.2},{scale:1,ease:'none',scrollTrigger:{trigger:l,start:'top bottom',end:'bottom top',scrub:true}});
  });

  $$('[data-tag]').forEach(function(t){
    var sun=$('.tag-sonne',t), ps=$$('.tag-punkt',t), tx=$$('.tag-text',t), sky=$('.tag-himmel',t), P=[.08,.29,.5,.71,.92];
    var pos=function(el,p){ el.style.left=(6+88*p)+'%'; el.style.top=((260-768*p*(1-p))/4.2)+'%'; };
    var setze=function(p){ pos(sun,p); var a=0; P.forEach(function(v,i){ if(p>=v-.07) a=i; }); ps.forEach(function(x,i){ x.classList.toggle('an',i<=a); }); tx.forEach(function(x,i){ x.classList.toggle('an',i===a); }); };
    ps.forEach(function(x,i){ pos(x,P[i]); }); setze(.04);
    var tl=gsap.timeline({scrollTrigger:{trigger:t,start:'top top',end:'+=2800',pin:true,scrub:.4,onUpdate:function(st){ setze(.04+st.progress*.92); }}});
    tl.to(sky,{backgroundColor:'#8FC1E6',duration:1,ease:'none'}).to(sky,{backgroundColor:'#EE9C6C',duration:1,ease:'none'}).to(sky,{backgroundColor:'#7C93A8',duration:.5,ease:'none'});
  });

  $$('[data-zeichnen]').forEach(function(p){ var L=p.getTotalLength(); p.style.strokeDasharray=L; p.style.strokeDashoffset=L;
    gsap.to(p,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:p.closest('svg'),start:'top 85%',end:'bottom 45%',scrub:.5}}); });

  $$('.etappe-bild img, .zwei .bild.dach img').forEach(function(im){
    gsap.fromTo(im,{yPercent:-7,scale:1.16},{yPercent:7,scale:1.16,ease:'none',scrollTrigger:{trigger:im.parentNode,start:'top bottom',end:'bottom top',scrub:true}}); });

  $$('.riese:not([data-sofort]):not(.karte-wort), .weiter .riese').forEach(function(h){
    gsap.fromTo(h,{xPercent:3},{xPercent:-3,ease:'none',scrollTrigger:{trigger:h,start:'top bottom',end:'bottom top',scrub:true}}); });

  W.addEventListener('load',function(){ ScrollTrigger.refresh(); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
})();
