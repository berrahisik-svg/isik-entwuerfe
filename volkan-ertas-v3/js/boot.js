/* Früh im Kopf: Zustände setzen, bevor gemalt wird. Ohne dieses Skript bleibt alles sichtbar. */
(function(){
  var d=document.documentElement, m=window.matchMedia;
  d.classList.add('js');
  var ruhig=m&&m('(prefers-reduced-motion: reduce)').matches;
  var touch=('ontouchstart' in window)||(m&&m('(hover: none)').matches);
  if(touch) d.classList.add('touch');
  if(!ruhig) d.classList.add('anim');
  try{
    if(sessionStorage.getItem('ve3-auftakt')) d.classList.add('kein-auftakt');
    else sessionStorage.setItem('ve3-auftakt','1');
  }catch(e){}
  /* Notanker: nach 4 s ist alles sichtbar, auch wenn ein Skript ausfällt */
  setTimeout(function(){ d.classList.add('bereit'); d.classList.add('frei'); if(!window.__ve){ d.classList.remove('anim'); } },4000);
})();
