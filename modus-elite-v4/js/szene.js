/* szene.js: Bewegung der Startseite. GSAP und ScrollTrigger liegen lokal unter js/lib/. */
(() => {
  const h = document.documentElement;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = h.classList.contains('touch');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Zahlen zählen hoch, sobald sie zu sehen sind
  if ('IntersectionObserver' in window && !ruhig) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target, ziel = +el.dataset.zahl, t0 = performance.now();
      const f = t => { const k = Math.min(1, (t - t0) / 1300), w = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(ziel * w); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }), { threshold: 0.6 });
    $$('[data-zahl]').forEach(el => io.observe(el));
  }

  // Knöpfe ziehen leicht zur Maus
  if (!touch && !ruhig) $$('[data-magnet]').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  if (!window.gsap || !window.ScrollTrigger || ruhig) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.meLenis) window.meLenis.on('scroll', ScrollTrigger.update);

  // Hero und Zahlen-Szene bleiben stehen, die nächste Szene schiebt sich darüber, das Bild darunter wird dunkel
  $$('.hero, .wucht').forEach(el => ScrollTrigger.create({ trigger: el, start: 'bottom bottom', end: () => '+=' + innerHeight, pin: true, pinSpacing: false, onUpdate: st => el.style.setProperty('--dunkel', (st.progress * .85).toFixed(3)) }));


  // Fünf Modi als Film: Abschnitt bleibt stehen, jede Szene schiebt sich von unten über die vorige, das Riesenwort fährt quer
  const rb = $('.runden');
  if (rb) {
    const szenen = $$('.runde', rb), punkte = $$('.runden-punkte i', rb); let aktiv = -1;
    rb.classList.add('fest');
    szenen.slice(1).forEach(sz => { sz.style.clipPath = 'inset(100% 0 0 0)'; });
    const spiel = i => { if (i === aktiv) return; aktiv = i;
      szenen.forEach((sz, k) => { const v = $('video', sz); if (k === i) { if (!v.src) v.src = v.dataset.rsrc; v.play().catch(() => {}); } else v.pause(); });
      punkte.forEach((p, k) => p.classList.toggle('an', k === i)); };
    const tl = gsap.timeline({ scrollTrigger: { trigger: rb, start: 'top top', end: () => '+=' + innerHeight * szenen.length * .9, pin: true, scrub: .6, invalidateOnRefresh: true,
      onUpdate: st => spiel(Math.min(szenen.length - 1, Math.floor(st.progress * szenen.length + .22))),
      onLeave: () => { aktiv = -1; szenen.forEach(sz => $('video', sz).pause()); }, onLeaveBack: () => { aktiv = -1; szenen.forEach(sz => $('video', sz).pause()); } } });
    szenen.forEach((sz, i) => {
      const w = $('.runde-wort', sz);
      tl.fromTo(w, { x: () => innerWidth * .12 }, { x: () => Math.min(-innerWidth * .08, innerWidth - w.scrollWidth - innerWidth * .04), duration: 1.25, ease: 'none' }, Math.max(0, i - .3));
      tl.fromTo($$('.runde-text > *', sz), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .05, ease: 'power2.out' }, i === 0 ? 0 : i - .08);
      if (i < szenen.length - 1) { const n = szenen[i + 1], o = { v: 100 }; tl.fromTo(o, { v: 100 }, { v: 0, duration: .4, ease: 'power2.inOut', onUpdate: () => { n.style.clipPath = 'inset(' + o.v.toFixed(2) + '% 0 0 0)'; } }, i + .62); }
    });
  }

  // Film im Schriftzug: die Buchstaben wachsen, bis der Film das ganze Bild füllt, dann kommen die sechs Zusagen
  const ma = $('.maske');
  if (ma) {
    ma.classList.add('fest');
    const h = $('.maske-blende h2', ma), bl = $('.maske-blende', ma), v = $('.maske-buehne > video', ma);
    gsap.timeline({ scrollTrigger: { trigger: ma, start: 'top top', end: () => '+=' + innerHeight * 2.4, pin: true, scrub: .6 } })
      .to(h, { scale: 34, xPercent: -12, duration: 1.1, ease: 'power2.in' }, .15)
      .to(bl, { autoAlpha: 0, duration: .15 }, 1.15)
      .to(v, { opacity: .36, duration: .35 }, 1.2)
      .to($('.maske-inhalt > p', ma), { opacity: 1, duration: .25 }, 1.3)
      .fromTo($$('.folgen li', ma), { opacity: 0, x: -50 }, { opacity: 1, x: 0, duration: .22, stagger: .14, ease: 'power2.out' }, 1.45)
      .to({}, { duration: .3 });
  }

  // Fenster des Mitgliederbereichs kippt aus der Schräge in die Ebene
  if ($('.fenster')) gsap.fromTo('.fenster', { rotateX: 34, rotateY: -16, scale: .84, transformOrigin: '50% 100%' }, { rotateX: 0, rotateY: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.blick', start: 'top 80%', end: 'top 12%', scrub: .6 } });

  // Filmbänder: Bild zieht beim Scrollen langsam auf
  $$('.band > video').forEach(v => gsap.fromTo(v, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: v.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));

  // Zeitstrahl: am Desktop bleibt der Abschnitt stehen und die Felder fahren quer durch
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (min-height: 640px)', () => {
    const s = $('.strahl'), spur = $('.strahl-spur'); if (!s) return;
    s.classList.add('quer');
    const weg = () => Math.max(0, spur.scrollWidth - innerWidth);
    const tw = gsap.to(spur, { x: () => -weg(), ease: 'none', scrollTrigger: { trigger: s, start: 'top top', end: () => '+=' + weg(), pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1 } });
    return () => { tw.scrollTrigger && tw.scrollTrigger.kill(); tw.kill(); gsap.set(spur, { clearProps: 'all' }); s.classList.remove('quer'); };
  });

  // Laufband neigt sich mit dem Scrolltempo
  const worte = $$('.lauf span');
  if (worte.length) ScrollTrigger.create({ trigger: '.lauf', start: 'top bottom', end: 'bottom top', onUpdate: st => { const v = Math.max(-14, Math.min(14, st.getVelocity() / -260)); gsap.to(worte, { skewX: v, duration: .35, overwrite: true }); } });

  // Riffelglas über den Schlussbildern wird beim Einscrollen klar
  $$('[data-paper="glas"]').forEach(fig => ScrollTrigger.create({ trigger: fig, start: 'top 96%', end: 'center 50%', onUpdate: st => {
    const k = 1 - st.progress;
    if (window.meFx) window.meFx.set(fig, { u_distortion: .95 * k, u_blur: .3 * k, u_size: .42 + .3 * (1 - k), u_highlights: .12 * k, u_shadows: .25 * k });
    fig.classList.toggle('klar', st.progress > .985);
  } }));

  $$('details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
