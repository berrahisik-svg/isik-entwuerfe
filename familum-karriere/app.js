(function () {
  var form = document.getElementById('form');
  var steps = form.querySelectorAll('.step');
  var bar = document.querySelector('.bar i');
  var back = document.getElementById('back');
  var err = document.getElementById('err');
  var send = document.getElementById('send');
  var answers = {};
  var cur = 1;
  var params = new URLSearchParams(location.search);
  var job = params.get('stelle') === 'steuer' ? 'steuer' : 'lohn';

  function setJob(j) {
    job = j;
    form.stelle.value = j;
    answers = {};
    document.querySelectorAll('[data-job]').forEach(function (el) { el.hidden = el.getAttribute('data-job') !== j; });
    document.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-pick') === j ? 'true' : 'false'); });
    document.querySelectorAll('.opt.on').forEach(function (b) { b.classList.remove('on'); });
    go(1);
  }
  function go(n) {
    cur = n;
    steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
    bar.style.width = (n * 25) + '%';
    back.hidden = n === 1;
  }
  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () { setJob(b.getAttribute('data-pick')); });
  });
  form.querySelectorAll('.opt').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.getAttribute('data-q');
      answers[q] = b.getAttribute('data-v');
      b.parentNode.querySelectorAll('.opt').forEach(function (o) { o.classList.toggle('on', o === b); });
      setTimeout(function () { go(cur + 1); }, 220);
    });
  });
  back.addEventListener('click', function () { if (cur > 1) go(cur - 1); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var bad = [];
    ['name', 'telefon', 'email', 'plz'].forEach(function (k) {
      var i = form[k], v = i.value.trim(), ok = v.length > 1;
      if (k === 'email') ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
      if (k === 'telefon') ok = v.replace(/\D/g, '').length >= 6;
      if (k === 'plz') ok = /^\d{5}$/.test(v);
      i.classList.toggle('bad', !ok);
      if (!ok) bad.push(k);
    });
    if (bad.length) { err.textContent = 'Bitte prüfe die rot markierten Felder.'; err.hidden = false; return; }
    if (!form.einwilligung.checked) { err.textContent = 'Bitte bestätige noch die Einwilligung.'; err.hidden = false; return; }
    if (form.firma.value) { done(); return; }
    var labels = job === 'lohn'
      ? ['Erfahrung Lohnbuchhaltung', 'Programm', 'Start']
      : ['Qualifikation', 'DATEV', 'Start'];
    var data = {
      stelle: job === 'lohn' ? 'Lohnbuchhalter (m/w/d)' : 'Steuerfachangestellte / Bilanzbuchhalter / Steuerfachwirt (m/w/d)',
      stelle_kurz: job === 'lohn' ? 'Lohn' : 'Steuer',
      name: form.name.value.trim(),
      telefon: form.telefon.value.trim(),
      email: form.email.value.trim(),
      plz: form.plz.value.trim(),
      frage1: labels[0] + ': ' + (answers.frage1 || '-'),
      frage2: labels[1] + ': ' + (answers.frage2 || '-'),
      frage3: labels[2] + ': ' + (answers.frage3 || '-'),
      quelle: [params.get('utm_source'), params.get('utm_campaign'), params.get('utm_content')].filter(Boolean).join(' / ') || 'direkt',
      zeitpunkt: new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })
    };
    send.disabled = true;
    send.textContent = 'Wird gesendet …';
    fetch('/familum-karriere/api/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () {
        send.disabled = false;
        send.textContent = 'Bewerbung absenden';
        err.textContent = 'Das hat nicht geklappt. Bitte versuche es noch einmal.';
        err.hidden = false;
      });
  });
  function done() {
    steps.forEach(function (s) { s.hidden = true; });
    document.getElementById('done').hidden = false;
    bar.style.width = '100%';
    back.hidden = true;
  }
  setJob(job);
})();
