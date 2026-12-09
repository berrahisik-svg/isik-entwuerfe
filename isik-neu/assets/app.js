(function (w, d) {
  'use strict';
  var root = d.documentElement, calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches, touch = root.classList.contains('touch');
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }

  /* Einblenden */
  var rv = $$('.rv, .ln');
  if ('IntersectionObserver' in w && !calm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });
  w.setTimeout(function () { $$('.hero .ln, .hero .rv').forEach(function (el) { el.classList.add('in'); }); }, 60);

  /* Zahlen hochzählen */
  function count(el) {
    var to = parseInt(el.getAttribute('data-count'), 10), t0 = null;
    if (calm || !to) return;
    el.textContent = '0';
    w.requestAnimationFrame(function tick(ts) { if (t0 === null) t0 = ts; var p = Math.min(1, (ts - t0) / 1300), k = 1 - Math.pow(1 - p, 4); el.textContent = Math.round(to * k).toLocaleString('de-DE'); if (p < 1) w.requestAnimationFrame(tick); });
  }
  if ('IntersectionObserver' in w) {
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } }); }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { io2.observe(el); });
  }

  /* Videos: passende Fassung laden, nur im Sichtfeld abspielen */
  $$('video[data-src-wide]').forEach(function (v) {
    v.src = v.getAttribute(w.innerWidth < 700 && v.getAttribute('data-src-tall') ? 'data-src-tall' : 'data-src-wide');
    if (calm) return;
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: 0.2 }).observe(v);
  });

  /* Scroll-gesteuert: wachsendes Showreel, Filmstreifen */
  var grow = $$('[data-grow]'), hs = $$('[data-hscroll]'), ticking = false;
  function frame() {
    ticking = false;
    var vh = w.innerHeight;
    grow.forEach(function (el) {
      var r = el.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.9)));
      el.style.setProperty('--p', p.toFixed(3));
    });
    if (!touch) hs.forEach(function (sec) {
      var track = sec.querySelector('.wk__t'), r = sec.getBoundingClientRect(), max = sec.offsetHeight - vh;
      var p = Math.max(0, Math.min(1, -r.top / max)), dist = track.scrollWidth - w.innerWidth + 48;
      track.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
    });
  }
  function size() {
    if (!touch) hs.forEach(function (sec) { var track = sec.querySelector('.wk__t'); sec.style.height = (track.scrollWidth - w.innerWidth + w.innerHeight + 48) + 'px'; });
    frame();
  }
  if (!calm) {
    w.addEventListener('scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(frame); } }, { passive: true });
    w.addEventListener('resize', size); w.addEventListener('load', size); size();
  } else root.classList.add('calm');

  /* Kopfzeile */
  var hd = d.querySelector('.hd');
  if (hd) w.addEventListener('scroll', function () { hd.classList.toggle('is-s', w.scrollY > 40); }, { passive: true });

  /* A: Bild folgt dem Zeiger in der Leistungsliste */
  var pv = d.querySelector('.sv__p');
  if (pv && !touch) {
    var im = pv.querySelector('img');
    $$('.sv__r').forEach(function (row) {
      row.addEventListener('mouseenter', function () { im.src = row.getAttribute('data-img'); pv.classList.add('on'); });
      row.addEventListener('mouseleave', function () { pv.classList.remove('on'); });
      row.addEventListener('mousemove', function (e) { pv.style.transform = 'translate3d(' + (e.clientX + 28) + 'px,' + (e.clientY - 150) + 'px,0)'; });
    });
  }

  /* B: Fragekarte */
  $$('[data-quiz]').forEach(function (q) {
    var steps = $$('[data-step]', q), bar = q.querySelector('.qc__bar i'), n = 0;
    function show(i) { n = i; steps.forEach(function (s, k) { s.classList.toggle('on', k === i); }); bar.style.width = ((i + 1) / steps.length * 100) + '%'; }
    $$('[data-next]', q).forEach(function (b) { b.addEventListener('click', function () { b.classList.add('pick'); w.setTimeout(function () { show(Math.min(n + 1, steps.length - 1)); }, 260); }); });
    show(0);
  });
})(window, document);
