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

  // Hero zieht langsamer weg als die Seite
  gsap.to('.hero-media picture, .hero-media video', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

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
