/* fx.js: WebGL-Effekte aus Paper Shaders (paper.design, Apache-2.0, lokal unter js/lib/paper-shaders.min.js).
   Bewusst andere Effekte als bei antega/werkdreizehn:
     dithering        -> Pixel-Raster im Start, im Menü, als Feuerscheibe („wenn es brennt“) und am heißen Stuhl
     smoke-ring       -> Rauchring um den Drehzahlmesser, dichter mit jeder offenen Frage
     fluted-glass     -> Riffelglas über Fotos, wird beim Einscrollen klar
     image-dithering  -> Porträt als Orange-Schwarz-Raster, unter der Maus kommt das Foto
   Jede Fläche startet erst in Sichtweite und wird weit außerhalb wieder freigegeben (WebGL-Kontexte sparen).
   Ohne WebGL oder bei "prefers-reduced-motion" bleibt die Seite unverändert und ruhig. */
(function(){
  var W=window, d=document.documentElement, P=W.Paper;
  var $$=function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  var anim=d.classList.contains('anim'), touch=d.classList.contains('touch');
  W.veFx={ set:function(){}, mount:function(){}, ok:false };
  if(!P||!P.ShaderMount) return;
  try{ var t=document.createElement('canvas'); if(!t.getContext('webgl2')) return; }catch(e){ return; }
  var C=function(c){ return P.getShaderColorFromString(c); };
  function sizing(o){ o=o||{}; return { u_fit:P.ShaderFitOptions[o.fit||'contain'], u_scale:o.scale==null?1:o.scale, u_rotation:o.rotation||0, u_offsetX:o.offsetX||0, u_offsetY:o.offsetY||0, u_originX:.5, u_originY:.5, u_worldWidth:0, u_worldHeight:0 }; }
  function merge(a,b){ for(var k in b) a[k]=b[k]; return a; }
  var bilder={};
  function lade(src){ if(!bilder[src]) bilder[src]=new Promise(function(ok,nein){ var i=new Image(); i.decoding='async'; i.onload=function(){ ok(i); }; i.onerror=nein; i.src=src; }); return bilder[src]; }

  /* ---------- Voreinstellungen ---------- */
  var DITHER={
    hero:  {back:'#0A0A0A',front:'#3a1606',shape:'warp',type:'4x4',size:3,scale:.55,speed:.35},
    menu:  {back:'#0A0A0A',front:'#2a1005',shape:'swirl',type:'4x4',size:3,scale:.8,speed:.5},
    stuhl: {back:'#0A0A0A',front:'#2b1206',shape:'sphere',type:'8x8',size:3,scale:.75,speed:.5},
    heiss: {back:'#160600',front:'#FC4F01',shape:'sphere',type:'8x8',size:3,scale:.95,speed:1.6},
    feuer: {back:'#0A0A0A',front:'#FC4F01',shape:'warp',type:'4x4',size:4,scale:.32,speed:1.25}
  };

  var FAB={
    dither:function(el){
      var o=DITHER[el.getAttribute('data-preset')]||DITHER.hero;
      return Promise.resolve({frag:P.ditheringFragmentShader,speed:o.speed,uni:merge({u_colorBack:C(o.back),u_colorFront:C(o.front),u_shape:P.DitheringShapes[o.shape],u_type:P.DitheringTypes[o.type],u_pxSize:o.size},sizing({fit:'none',scale:o.scale}))});
    },
    rauch:function(el){
      return Promise.resolve({frag:P.smokeRingFragmentShader,speed:.45,uni:merge({u_colorBack:C('#00000000'),u_colors:[C('#0A0A0A'),C('#5a2a12')],u_colorsCount:2,u_noiseScale:2.6,u_noiseIterations:8,u_radius:.36,u_thickness:.2,u_innerShape:.8,u_noiseTexture:P.getShaderNoiseTexture()},sizing({fit:'contain',scale:1}))});
    },
    chrom:function(el){
      var tint=el.getAttribute('data-tint')||'#ffffff';
      return Promise.resolve({frag:P.liquidMetalFragmentShader,speed:+(el.getAttribute('data-speed')||.8),uni:merge({u_colorBack:C('#00000000'),u_colorTint:C(tint),u_contour:.4,u_distortion:.07,u_softness:.08,u_repetition:2,u_shiftRed:.3,u_shiftBlue:.3,u_angle:70,u_isImage:false,u_shape:P.LiquidMetalShapes.circle},sizing({fit:'contain',scale:+(el.getAttribute('data-scale')||1)}))});
    },
    glas:function(el){
      var img=el.querySelector('img');
      return lade(img.currentSrc||img.src).then(function(i){ return {frag:P.flutedGlassFragmentShader,speed:0,mip:['u_image'],uni:merge({u_image:i,u_colorBack:C('#00000000'),u_colorShadow:C('#000000'),u_colorHighlight:C('#ffffff'),u_shadows:.25,u_size:.42,u_angle:0,u_distortion:.9,u_shift:0,u_blur:.25,u_edges:.3,u_stretch:0,u_distortionShape:P.GlassDistortionShapes.prism,u_highlights:.12,u_shape:P.GlassGridShapes.lines,u_marginLeft:0,u_marginRight:0,u_marginTop:0,u_marginBottom:0,u_grainMixer:0,u_grainOverlay:.06},sizing({fit:'cover'}))}; });
    },
    raster:function(el){
      var img=el.querySelector('img');
      return lade(img.currentSrc||img.src).then(function(i){ return {frag:P.imageDitheringFragmentShader,speed:0,uni:merge({u_image:i,u_colorFront:C('#FC4F01'),u_colorBack:C('#0A0A0A'),u_colorHighlight:C('#ffffff'),u_type:P.DitheringTypes['8x8'],u_pxSize:2.5,u_colorSteps:2,u_originalColors:false,u_inverted:false},sizing({fit:'cover'}))}; });
    }
  };

  /* ---------- Verwaltung ---------- */
  var flaechen=[];
  function Flaeche(el){
    var f={el:el,typ:el.getAttribute('data-paper'),m:null,warte:false,weg:0,sicht:false,extra:{}};
    f.an=function(){
      if(f.m||f.warte) return; f.warte=true;
      FAB[f.typ](el).then(function(c){
        f.warte=false; if(!f.sicht) return;
        el.setAttribute('data-paper-shader','');
        try{
          var bild=f.typ==='glas'||f.typ==='raster', px=touch?1:(bild?1.5:1), max=touch?1200*800:(bild?1920*1200:1600*1000);
          f.m=new P.ShaderMount(el,c.frag,merge(c.uni,f.extra),{premultipliedAlpha:true,alpha:true},anim?c.speed:0,(Math.random()*20000)|0,px,max,c.mip||[]);
          f.speed=c.speed; el.classList.add('fx-an');
        }catch(e){ f.m=null; }
      }).catch(function(){ f.warte=false; });
    };
    f.aus=function(){ if(!f.m) return; try{ f.m.dispose(); }catch(e){} f.m=null; el.classList.remove('fx-an'); var cv=el.querySelector(':scope>canvas'); if(cv) cv.remove(); };
    f.set=function(u){ merge(f.extra,u); if(f.m) f.m.setUniforms(u); };
    el.__fx=f; flaechen.push(f); return f;
  }
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ var f=en.target.__fx; if(!f) return; f.sicht=en.isIntersecting;
    if(en.isIntersecting){ clearTimeout(f.weg); f.an(); } else { clearTimeout(f.weg); f.weg=setTimeout(function(){ if(!f.sicht) f.aus(); },1200); } }); },{rootMargin:'35% 0px'});
  function start(){
    $$('[data-paper]').forEach(function(el){ var typ=el.getAttribute('data-paper'); if(!anim&&typ==='glas') return; if(el.closest('.auftakt')&&(!anim||d.classList.contains('kein-auftakt'))) return; if(FAB[typ]){ Flaeche(el); io.observe(el); } });
    W.veFx.ok=true;
  }
  W.veFx.aus=function(el){ if(!el) return; if(el&&el.__fx){ io.unobserve(el); clearTimeout(el.__fx.weg); el.__fx.sicht=false; el.__fx.aus(); } };
  W.veFx.set=function(el,u){ if(el&&el.__fx) el.__fx.set(u); };
  W.veFx.speed=function(el,s){ if(el&&el.__fx&&el.__fx.m&&anim) el.__fx.m.setSpeed(s); };
  W.veFx.dither=function(el,name){ var o=DITHER[name]; if(!o||!el||!el.__fx) return; el.__fx.set({u_colorBack:C(o.back),u_colorFront:C(o.front),u_scale:o.scale}); if(el.__fx.m&&anim) el.__fx.m.setSpeed(o.speed); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
