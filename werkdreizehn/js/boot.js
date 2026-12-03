/* Früh im Kopf: Zustände setzen, bevor gemalt wird. Ohne dieses Skript bleibt alles sichtbar. */
(function(){
  var d=document.documentElement, m=window.matchMedia;
  d.classList.add('js');
  var ruhig=m&&m('(prefers-reduced-motion: reduce)').matches;
  var touch=('ontouchstart' in window)||(m&&m('(hover: none)').matches);
  if(touch) d.classList.add('touch');
  if(!ruhig) d.classList.add('anim');
  try{
    if(sessionStorage.getItem('w13-nav')){ d.classList.add('von-nav'); sessionStorage.removeItem('w13-nav'); }
    if(sessionStorage.getItem('w13-auftakt')) d.classList.add('kein-auftakt');
    else sessionStorage.setItem('w13-auftakt','1');
  }catch(e){}
  /* Notanker: nach 4 s ist alles sichtbar, auch wenn ein Skript ausfällt */
  setTimeout(function(){ d.classList.add('bereit'); d.classList.add('frei'); if(!window.__w13){ d.classList.remove('anim'); } },4000);
})();
