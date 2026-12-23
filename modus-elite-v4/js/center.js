(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lager = { hol: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (_) { return d; } }, leg: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
  const TEXT = ['', 'Ab 3. Januar 2027', 'Ab 2. Quartal 2027'];
  let stand = lager.hol('me_demo_stand', 0);
  let gelesen = lager.hol('me_demo_gelesen', []);

  // Bereiche: immer nur einer sichtbar
  const sichten = $$('.c-sicht'), links = $$('.c-nav a');
  const zeig = () => {
    const id = (location.hash || '#start').slice(1);
    const ziel = sichten.find(s => s.id === id) || sichten[0];
    sichten.forEach(s => { s.hidden = s !== ziel; s.classList.toggle('an', s === ziel); });
    links.forEach(a => { if (a.getAttribute('href') === '#' + ziel.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    scrollTo(0, 0);
  };
  addEventListener('hashchange', zeig); zeig();

  // Fortschritt
  const ring = $('#ring'), U = 326.7;
  const malen = () => {
    const alle = stand >= 1;
    $$('[data-ab]').forEach(el => {
      const zu = stand < +el.dataset.ab;
      el.classList.toggle('zu', zu);
      const s = $('[data-status]', el); if (s) s.textContent = zu ? TEXT[+el.dataset.ab] : 'Freigeschaltet';
    });
    $$('[data-kapitel]').forEach(el => {
      const da = gelesen.includes(+el.dataset.kapitel);
      el.classList.toggle('fertig', da);
      $('[data-status]', el).textContent = da ? 'Gelesen' : 'Freigeschaltet';
    });
    const n = gelesen.length;
    $('#ring-zahl').textContent = n + ' von 3';
    $('#ring-text').textContent = alle ? 'der ersten Kapitel gelesen. Alle weiteren sind jetzt offen.' : 'freigeschalteten Kapiteln gelesen';
    ring.style.strokeDashoffset = String(U - U * n / 3);
    $$('[data-stand]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stand === stand)));
  };
  $$('[data-stand]').forEach(b => b.addEventListener('click', () => { stand = +b.dataset.stand; lager.leg('me_demo_stand', stand); malen(); }));

  // Leser
  const leser = $('#leser'); let offen = 0;
  $$('[data-lesen]').forEach(b => b.addEventListener('click', () => { offen = +b.dataset.lesen; $('#leser-t').textContent = 'Kapitel ' + offen; $('#gelesen').textContent = gelesen.includes(offen) ? 'Als ungelesen markieren' : 'Als gelesen markieren'; leser.showModal(); }));
  $('#leser-zu').addEventListener('click', () => leser.close());
  leser.addEventListener('click', e => { if (e.target === leser) leser.close(); });
  $('#gelesen').addEventListener('click', () => {
    gelesen = gelesen.includes(offen) ? gelesen.filter(k => k !== offen) : [...gelesen, offen];
    lager.leg('me_demo_gelesen', gelesen); leser.close(); malen();
  });

  // Feedback bleibt nur in diesem Browser
  const fb = $('#fb'), liste = $('#fb-liste');
  let eintraege = lager.hol('me_demo_feedback', []);
  const zeigFb = () => {
    liste.textContent = '';
    eintraege.slice().reverse().forEach(e => {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = 'Gesendet am ' + new Date(e.zeit).toLocaleDateString('de-DE'); s.textContent = e.text;
      li.append(b, s); liste.appendChild(li);
    });
  };
  fb.addEventListener('submit', e => {
    e.preventDefault();
    const text = new FormData(fb).get('text').toString().trim(); if (!text) return;
    eintraege.push({ text, zeit: Date.now() }); lager.leg('me_demo_feedback', eintraege);
    fb.reset(); $('.meldung', fb).textContent = 'Demo: Gespeichert nur in diesem Browser. Auf der echten Seite landet die Nachricht beim Coach.';
    zeigFb();
  });
  zeigFb(); malen();
})();
