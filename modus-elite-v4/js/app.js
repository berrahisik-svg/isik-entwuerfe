(() => {
  const h = document.documentElement;
  const ME = window.ME || { demo: true, api: {} };
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Sanftes Scrollen nur am Desktop
  if (window.Lenis && !h.classList.contains('touch') && !ruhig && innerWidth >= 1024) {
    const lenis = new Lenis({ duration: 1.05, anchors: { offset: -72 } });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    window.meLenis = lenis;
  }

  // Kopfzeile
  const top = $('.top');
  if (top) {
    let alt = 0;
    const lauf = () => {
      const y = scrollY;
      top.classList.toggle('zu', y > innerHeight * 0.5);
      top.classList.toggle('weg', y > alt && y > innerHeight * 1.2);
      alt = y;
    };
    addEventListener('scroll', lauf, { passive: true }); lauf();
  }

  // Hero-Film: je nach Format die passende Fassung
  const hv = $('.hero-media video');
  if (hv && !ruhig) {
    const hoch = matchMedia('(orientation: portrait)');
    const setzen = () => {
      const src = hoch.matches ? hv.dataset.m : hv.dataset.d;
      if (hv.dataset.jetzt === src) return;
      hv.dataset.jetzt = src; hv.classList.remove('spielt'); hv.poster = src.replace('.mp4', '.webp'); hv.src = src;
      hv.play().then(() => hv.classList.add('spielt')).catch(() => {});
    };
    hv.addEventListener('playing', () => hv.classList.add('spielt'));
    setzen(); hoch.addEventListener('change', setzen);
  }

  // Filme erst laden und spielen, wenn sie zu sehen sind
  const filme = $$('video[data-src]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !ruhig && !v.closest('[hidden]')) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else v.pause();
    }), { rootMargin: '120px' });
    filme.forEach(v => io.observe(v));

    // Einblenden
    const ein = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('drin'); ein.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-z]').forEach(el => {
      const teile = [];
      el.childNodes.forEach(n => teile.push(n));
      el.textContent = '';
      let i = 0;
      const wort = (w, ziel) => {
        const a = document.createElement('span'); a.className = 'wt';
        const b = document.createElement('span'); b.textContent = w;
        b.style.transitionDelay = (i++ * 55) + 'ms';
        a.appendChild(b); ziel.appendChild(a); ziel.appendChild(document.createTextNode(' '));
      };
      teile.forEach(n => {
        if (n.nodeType === 3) n.textContent.split(/[ \n\t]+/).filter(Boolean).forEach(w => wort(w, el));
        else { const c = n.cloneNode(false); n.textContent.split(/[ \n\t]+/).filter(Boolean).forEach(w => wort(w, c)); el.appendChild(c); }
      });
    });
    $$('[data-r],[data-z]').forEach((el, i) => {
      if (el.dataset.r && !isNaN(+el.dataset.r)) el.style.transitionDelay = (+el.dataset.r * 80) + 'ms';
      ein.observe(el);
    });
  } else h.classList.add('sicher');

  // Modus-Schalter
  $$('[data-modus]').forEach(b => {
    const tabs = $$('[role=tab]', b), tafeln = $$('[role=tabpanel]', b);
    const zeig = (i, fokus, klick) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      tafeln.forEach((p, k) => {
        p.hidden = k !== i; p.classList.toggle('an', k === i);
        const v = $('video', p);
        if (v) { if (k === i && !ruhig) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }
      });
      b.style.setProperty('--stufe', i);
      if (fokus) tabs[i].focus();
      if (klick && b.hasAttribute('data-folgen') && innerWidth < 960) tafeln[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => zeig(i, false, true));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); zeig((i + d + tabs.length) % tabs.length, true); }
      });
    });
    tafeln.forEach((p, k) => { p.hidden = k !== 0; p.classList.toggle('an', k === 0); });
    tabs.forEach((t, k) => { t.tabIndex = k === 0 ? 0 : -1; });
    b.style.setProperty('--stufe', 0);
    const dreh = $('.regler-knopf', b);
    if (dreh) dreh.addEventListener('click', () => zeig((tabs.findIndex(t => t.getAttribute('aria-selected') === 'true') + 1) % tabs.length));
  });

  // Countdown bis zum Ende des Vorbestellpreises
  const uhr = $$('[data-uhr]');
  if (uhr.length && !h.classList.contains('released')) {
    const ende = Date.parse(ME.ende || '2027-01-03T00:00:00+01:00');
    const zwei = n => String(n).padStart(2, '0');
    const tick = () => {
      let s = Math.max(0, Math.floor((ende - Date.now()) / 1000));
      const t = Math.floor(s / 86400); s -= t * 86400;
      const st = Math.floor(s / 3600); s -= st * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      uhr.forEach(u => {
        const set = (k, v) => { const el = $('[data-' + k + ']', u); if (el && el.textContent !== v) el.textContent = v; };
        set('t', String(t)); set('st', zwei(st)); set('m', zwei(m)); set('s', zwei(s));
      });
      $$('[data-tage]').forEach(el => { el.textContent = t === 1 ? 'Noch 1 Tag' : 'Noch ' + t + ' Tage'; });
    };
    tick(); setInterval(tick, 1000);
  }

  // Kaufleiste am Handy
  const leiste = $('.leiste'), hero = $('.hero'), preis = $('#preis');
  if (leiste && hero && 'IntersectionObserver' in window) {
    let ausHero = false, imPreis = false;
    const neu = () => leiste.classList.toggle('da', ausHero && !imPreis);
    new IntersectionObserver(e => { ausHero = !e[0].isIntersecting; neu(); }).observe(hero);
    if (preis) new IntersectionObserver(e => { imPreis = e[0].isIntersecting; neu(); }, { threshold: 0.08 }).observe(preis);
  }

  // Bestellschritt: Zusammenfassung und gesondertes Kästchen zum Widerrufsrecht (§ 356 Abs. 5 BGB).
  // Gleicher Ablauf wie auf moduselite.de: POST an /api/checkout mit { verzicht, zeit }, Antwort { url } führt zu Stripe.
  const dlg = $('#bestell');
  if (dlg) {
    const verz = $('#mverz'), weiter = $('#mweiter'), fehler = $('#mfehler');
    let zeit = null;
    $$('.buy').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); verz.checked = false; zeit = null; fehler.textContent = '';
      weiter.setAttribute('aria-disabled', 'true');
      if (dlg.showModal) dlg.showModal(); else location.href = 'kasse.html';
    }));
    verz.addEventListener('change', () => { zeit = verz.checked ? new Date().toISOString() : null; weiter.setAttribute('aria-disabled', String(!verz.checked)); });
    $('#mzu').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    weiter.addEventListener('click', async e => {
      e.preventDefault();
      if (!verz.checked) { fehler.textContent = 'Bitte setz zuerst das Häkchen.'; return; }
      if (weiter.dataset.busy) return;
      weiter.dataset.busy = '1';
      const label = weiter.textContent; weiter.textContent = 'Moment …'; fehler.textContent = '';
      if (ME.demo) {
        try { sessionStorage.setItem('me_verzicht', zeit); } catch (_) {}
        location.href = 'kasse.html'; return;
      }
      try {
        const r = await fetch(ME.api.checkout, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ verzicht: true, zeit }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.url) { location.href = j.url; return; }
        fehler.textContent = j.fehler || 'Das hat leider nicht geklappt. Bitte versuch es nochmal.';
      } catch (_) { fehler.textContent = 'Keine Verbindung. Bitte versuch es nochmal.'; }
      weiter.textContent = label; delete weiter.dataset.busy;
    });
  }

  // Formulare: Kontakt, Widerruf, Login
  $$('form[data-form]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const art = f.dataset.form, msg = $('.meldung', f), btn = $('button', f);
    const daten = Object.fromEntries(new FormData(f));
    if (daten.website) return;
    btn.disabled = true; msg.textContent = 'Wird gesendet …';
    if (ME.demo) {
      await new Promise(r => setTimeout(r, 600));
      if (art === 'login') {
        try { localStorage.setItem('me_demo_mail', daten.email || ''); } catch (_) {}
        msg.textContent = 'Demo: Auf der echten Seite kommt jetzt der Login-Link per Mail.';
        const w = $('#demo-weiter'); if (w) w.hidden = false;
      } else if (art === 'widerruf') msg.textContent = 'Demo: Auf der echten Seite geht der Widerruf jetzt ein und die Eingangsbestätigung kommt per Mail. Im Entwurf wird nichts gesendet.';
      else msg.textContent = 'Demo: Auf der echten Seite kommt die Nachricht jetzt an. Im Entwurf wird nichts gesendet.';
      btn.disabled = false; return;
    }
    try {
      const r = await fetch(ME.api[art], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(daten) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        msg.textContent = art === 'widerruf' ? 'Dein Widerruf ist eingegangen (' + (j.eingang || '') + '). Die Eingangsbestätigung haben wir dir gerade per Mail geschickt.'
          : art === 'login' ? 'Wenn es zu dieser Adresse einen Zugang gibt, ist der Login-Link jetzt unterwegs.'
          : 'Danke! Deine Nachricht ist angekommen. Ich melde mich so schnell wie möglich.';
        f.reset();
      } else msg.textContent = j.fehler || 'Das hat leider nicht geklappt.';
    } catch (_) { msg.textContent = 'Keine Verbindung. Bitte versuch es nochmal.'; }
    btn.disabled = false;
  }));

  // Demo-Kasse
  const zahl = $('#demo-zahlen');
  if (zahl) zahl.addEventListener('click', () => {
    zahl.textContent = 'Moment …';
    try { localStorage.setItem('me_demo_kauf', new Date().toISOString()); } catch (_) {}
    setTimeout(() => { location.href = 'danke.html'; }, 700);
  });
})();
