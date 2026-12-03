/* werkdreizehn: 3D-Konfigurator. Eigene Umsetzung mit three.js (lokal), ohne fremden Dienst. */
import * as THREE from './lib/three.module.min.js';
import { OrbitControls } from './lib/OrbitControls.js';
import { RGBELoader } from './lib/RGBELoader.js';
import { GLTFLoader } from './lib/GLTFLoader.js';

const app = document.querySelector('[data-konf-app]');
if (app) start();

function start() {
  const $ = (s, c) => (c || app).querySelector(s), $$ = (s, c) => Array.from((c || app).querySelectorAll(s));
  const form = $('[data-konf]'), canvas = $('[data-konf-canvas]'), buehne = $('.konf-buehne');
  const de = (n, st) => n.toLocaleString('de-DE', { minimumFractionDigits: st || 0, maximumFractionDigits: st || 0 });
  const NAMEN = { terrasse: 'Terrassendach TDS', skyview: 'Flachdach SkyView', lamelle: 'Lamellendach SunPro', carport: 'Carport Flat Line', winter: 'Kaltwintergarten' };
  const MARK = { unter: 'Unterdachmarkise', auf: 'Aufdachmarkise' }; let fotos = [];
  const DACH = { klar: '8 mm klar (VSG)', matt: '8 mm matt (VSG)', sonne: 'Sonnenschutzglas', steg: 'Stegplatten 16 mm' };
  const FARBE = { 7016: ['Anthrazitgrau RAL 7016', 0x383e42], 9005: ['Tiefschwarz RAL 9005', 0x141516], 9016: ['Verkehrsweiß RAL 9016', 0xf1f0ea], 9006: ['Weißaluminium RAL 9006', 0xa1a1a0] };
  const SEITE = { offen: 'offen', fest: 'Festverglasung', schiebe: 'Glasschiebewand', markise: 'elektrische Senkrechtmarkise' };

  /* ---------- Reiter ---------- */
  const reiter = $$('[data-tab]'), tafeln = $$('[data-pane]'); let aktiv = 0;
  function zeig(i) { aktiv = Math.max(0, Math.min(tafeln.length - 1, i));
    reiter.forEach((r, k) => r.setAttribute('aria-selected', k === aktiv ? 'true' : 'false'));
    tafeln.forEach((t, k) => { t.hidden = k !== aktiv; });
    $('[data-zurueck]').disabled = aktiv === 0; $('[data-weiter]').hidden = aktiv === tafeln.length - 1; }
  reiter.forEach((r, k) => r.addEventListener('click', () => zeig(k)));
  $('[data-zurueck]').addEventListener('click', () => zeig(aktiv - 1));
  $('[data-weiter]').addEventListener('click', () => zeig(aktiv + 1));

  /* ---------- Zustand ---------- */
  function lies() { const f = form; return {
    art: f.art.value, aufbau: f.aufbau.value, fassade: f.fassade.value, vorsprung: f.vorsprung.checked,
    b: +f.b.value, t: +f.t.value, h: +f.h.value, dach: f.dach.value, winkel: +f.winkel.value, farbe: f.farbe.value,
    links: f.links.value, rechts: f.rechts.value, front: f.front.value, markise: f.markise.value || 'ohne', aus: +f.aus.value, neigung: +f.neigung.value, ral: f.ral.value.trim().slice(0, 40),
    led: f.led.value === '1', lsp: +f.lsp.value, heiz: f.heiz.checked, schatten: $('[data-schatten]').getAttribute('aria-pressed') === 'true', zeit: +$('[data-zeit]').value, mass: $('[data-masse]').getAttribute('aria-pressed') === 'true' }; }
  function setze(z) { Object.keys(z).forEach(k => { const el = form.elements[k]; if (!el) return;
    if (el.type === 'checkbox') el.checked = !!z[k]; else el.value = (k === 'led' ? (z[k] ? '1' : '0') : z[k]); }); }
  try { const alt = JSON.parse(localStorage.getItem('w13-konf2') || 'null'); if (alt) setze(alt); } catch (e) {}

  function text(z) {
    const wand = z.art === 'carport' || z.aufbau === 'frei' ? 'freistehend' : 'an der Hauswand';
    const flachT = z.art === 'lamelle' || z.art === 'carport' || z.art === 'skyview';
    const t = [NAMEN[z.art] + ' ' + wand, Math.round(z.b * 100) + ' cm breit, ' + Math.round(z.t * 100) + ' cm tief, Höhe an der Wand ' + Math.round(z.h * 100) + ' cm' + (flachT ? '' : ', Dachneigung ' + z.neigung + ' Grad'), 'Profilfarbe ' + (z.ral ? 'Wunsch: ' + z.ral.replace(/[<>&]/g, '') : FARBE[z.farbe][0])];
    if (z.art === 'terrasse' || z.art === 'winter' || z.art === 'skyview') t.push('Eindeckung: ' + DACH[z.dach]);
    if (z.art === 'lamelle') t.push('Lamellen drehbar');
    if (z.art !== 'carport') { const s = []; if (z.links !== 'offen') s.push('links ' + SEITE[z.links]); if (z.rechts !== 'offen') s.push('rechts ' + SEITE[z.rechts]); if (z.front !== 'offen') s.push('vorne ' + SEITE[z.front]); if (s.length) t.push('Erweiterungen: ' + s.join(', ')); }
    if (z.markise !== 'ohne' && z.art !== 'carport') t.push(MARK[z.markise]);
    if (z.led) t.push('LED-Set'); if (z.lsp) t.push('Lautsprecher ' + z.lsp + 'er-Set'); if (fotos.length) t.push(fotos.length + ' Baustellenbild' + (fotos.length > 1 ? 'er' : '')); if (z.heiz && z.art !== 'carport') t.push('Heizstrahler');
    return t;
  }
  function anzeigen(z) {
    $('#kbo').textContent = Math.round(z.b * 100) + ' cm'; $('#kto').textContent = Math.round(z.t * 100) + ' cm'; $('#kho').textContent = Math.round(z.h * 100) + ' cm'; $('#kno').textContent = z.neigung + ' Grad';
    $('#kwo').textContent = z.winkel < 10 ? 'geschlossen' : z.winkel < 50 ? 'halb offen' : 'offen'; $('#kao').textContent = Math.round(z.aus * 100) + ' %';
    $('#kzo').textContent = (z.zeit < 6.2 || z.zeit > 20.3) ? 'Nacht' : Math.floor(z.zeit) + ' Uhr';
    $('[data-kflaeche]').textContent = de(z.b * z.t, 1);
    $('[data-kzus]').innerHTML = text(z).map(x => '<li>' + x + '</li>').join('');
    app.setAttribute('data-art', z.art);
  }

  /* ---------- Szene ---------- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); } catch (e) { renderer = null; }
  if (!renderer) { app.classList.add('ohne-3d'); form.addEventListener('input', () => anzeigen(lies())); anzeigen(lies()); zeig(0); knoepfe(null); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 120);
  cam.position.set(7.5, 4.2, 9.5);
  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.maxPolarAngle = Math.PI / 2 - .04; ctl.minDistance = 4; ctl.maxDistance = 24; ctl.enablePan = false; ctl.autoRotate = true; ctl.autoRotateSpeed = .5;
  canvas.addEventListener('pointerdown', () => { ctl.autoRotate = false; app.classList.add('beruehrt'); }, { once: true });
  const hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a7a66, 1.1); scene.add(hemi);
  const sonne = new THREE.DirectionalLight(0xfff2d6, 2.4); sonne.castShadow = true; sonne.shadow.mapSize.set(window.matchMedia('(max-width:900px)').matches ? 2048 : 4096, window.matchMedia('(max-width:900px)').matches ? 2048 : 4096);
  Object.assign(sonne.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sonne.shadow.bias = -.0004; scene.add(sonne); scene.add(sonne.target);
  const warm = new THREE.PointLight(0xffc98a, 0, 12, 1.6); scene.add(warm);
  sonne.shadow.radius = 5; sonne.shadow.normalBias = .03;
  /* Himmel als Kuppel mit Verlauf, dient auch als Spiegelung in Glas und Lack */
  const himmelMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { oben: { value: new THREE.Color(0x5fa3dc) }, unten: { value: new THREE.Color(0xdcecf6) } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 oben;uniform vec3 unten;varying vec3 vP;void main(){float h=clamp(normalize(vP).y*1.25+.08,0.,1.);gl_FragColor=vec4(mix(unten,oben,pow(h,.6)),1.);}' });
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), himmelMat); scene.add(himmel);
  const pmrem = new THREE.PMREMGenerator(renderer), umw = new THREE.Scene(); umw.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), himmelMat.clone()));
  const bodenU = new THREE.Mesh(new THREE.CircleGeometry(60, 24), new THREE.MeshBasicMaterial({ color: 0x8a8272 })); bodenU.rotation.x = -Math.PI / 2; bodenU.position.y = -1; umw.add(bodenU);
  const gradEnv = pmrem.fromScene(umw, .04).texture; scene.environment = gradEnv; let hdrTex = null, hdrEnv = null; const MOD = {};
  /* Echte Materialien, echter Himmel und Modelle (Poly Haven, CC0), lokal unter assets/3d */
  const TL = new THREE.TextureLoader(), maxA = renderer.capabilities.getMaxAnisotropy();
  const tex = (n, srgb) => { const t = TL.load('assets/3d/' + n + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxA); return t; };
  const stoff = (m, n, r) => { m.map = tex(n + '-d', true); m.normalMap = tex(n + '-n'); m.map.repeat.set(r, r); m.normalMap.repeat.set(r, r); m.color.setHex(0xffffff); m.needsUpdate = true; };
  const wdh = (m, x, y) => { if (m.map) m.map.repeat.set(x, y); if (m.normalMap) m.normalMap.repeat.set(x, y); };
  new RGBELoader().load('assets/3d/himmel.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; hdrTex = t; hdrEnv = pmrem.fromEquirectangular(t).texture; licht(lies()); });
  const GL = new GLTFLoader(); ['tischset', 'pflanze2', 'auto'].forEach(n => GL.load('assets/3d/' + n + '/modell.gltf', g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.userData.keep = true; } }); MOD[n] = g.scene; neu(); }));
  const kiste = new THREE.Box3(), mass3 = new THREE.Vector3(), mitte3 = new THREE.Vector3();
  function setz(vorlage, x, zz, ziel, modus) { const c = vorlage.clone(true); kiste.setFromObject(c); kiste.getSize(mass3);
    if (modus === 'h') c.scale.setScalar(ziel / mass3.y); if (modus === 'l') { if (mass3.x > mass3.z) c.rotation.y = Math.PI / 2; c.scale.setScalar(ziel / Math.max(mass3.x, mass3.z)); }
    c.updateMatrixWorld(true); kiste.setFromObject(c); kiste.getCenter(mitte3); c.position.set(x - mitte3.x, .035 - kiste.min.y, zz - mitte3.z); gruppe.add(c); return c; }

  function leinwand(w, h, mal) { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
  const texHolz = leinwand(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#b89472', '#ac8866', '#c09c7a', '#a88462'][i % 4]; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(60,40,25,.35)'; g.fillRect(0, i * 32 + 31, w, 1); g.fillRect((i * 97) % w, i * 32, 1, 31); } });
  texHolz.repeat.set(5, 5);
  const texKlinker = leinwand(256, 128, (g, w, h) => { g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) { g.fillStyle = ['#9c4a35', '#a8553c', '#8f4230', '#b05e43'][(r * 3 + c + 4) % 4]; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); } });
  const M = {
    boden: new THREE.MeshStandardMaterial({ map: texHolz, roughness: .9 }), rasen: new THREE.MeshStandardMaterial({ color: 0x7f9a6a, roughness: 1 }),
    putz: new THREE.MeshStandardMaterial({ color: 0xece9e2, roughness: .95 }), klinker: new THREE.MeshStandardMaterial({ map: texKlinker, roughness: .9 }),
    fenster: new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: .06, metalness: .9 }), rahmen: new THREE.MeshStandardMaterial({ color: 0x383e42, roughness: .42, metalness: .55 }),
    gruen: new THREE.MeshStandardMaterial({ color: 0x4f7a45, roughness: 1 }), topf: new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .7 }), moebel: new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: .9 }), holz: new THREE.MeshStandardMaterial({ color: 0x8a6a4c, roughness: .8 }), auto: new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: .3, metalness: .7 }), reifen: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .9 }), sockel: new THREE.MeshStandardMaterial({ color: 0x8d8a85, roughness: .95 }),
    glas: new THREE.MeshPhysicalMaterial({ color: 0xd6edf7, transparent: true, opacity: .2, roughness: .02, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
    tuch: new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: .95, side: THREE.DoubleSide }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd9a0, emissiveIntensity: .4 }), heiz: new THREE.MeshStandardMaterial({ color: 0x2a2a2a, emissive: 0xff5a1a, emissiveIntensity: 0 }),
    dachz: new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: .85 }), schneeM: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }), stamm: new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 1 }),
    linie: new THREE.LineBasicMaterial({ color: 0xF4B81C })
  };
  stoff(M.boden, 'deck', 3); stoff(M.putz, 'putz', 2); stoff(M.klinker, 'klinker', 2); stoff(M.rasen, 'rasen', 30); M.pflaster = new THREE.MeshStandardMaterial({ roughness: .9 }); stoff(M.pflaster, 'pflaster', 3); const rasenMap = M.rasen.map; M.boden.normalScale.set(1.3, 1.3); M.boden.color.setHex(0xd6cabb); M.putz.roughness = 1;
  const rasen = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), M.rasen); rasen.rotation.x = -Math.PI / 2; rasen.position.y = -.03; rasen.receiveShadow = true; scene.add(rasen);
  const gruppe = new THREE.Group(); scene.add(gruppe);
  /* Wetter in der Szene: Regen als Striche, Schnee als Flocken. Unter dem Dach bleibt es trocken. */
  let wetter = 'sonne', dachInfo = { B: 5, T: 3.5, H: 2.3 }, aufbau = [], letzteArt = '', einflug = performance.now();
  const NR = 1300, NS = 1600, px = new Float32Array(NS), py = new Float32Array(NS), pz = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { px[i] = (Math.random() - .5) * 30; py[i] = Math.random() * 13; pz[i] = (Math.random() - .5) * 30 + 3; }
  const rPos = new Float32Array(NR * 6), sPos = new Float32Array(NS * 3);
  const regen = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rPos, 3)), new THREE.LineBasicMaterial({ color: 0xd4e6f3, transparent: true, opacity: .5 }));
  const schnee = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sPos, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: .075, transparent: true, opacity: .92 }));
  regen.frustumCulled = schnee.frustumCulled = false; regen.visible = schnee.visible = false; scene.add(regen); scene.add(schnee);
  scene.fog = new THREE.Fog(0xdcecf6, 22, 75); let zuletzt = performance.now();
  function wetterLauf(dt, t) { const r = wetter === 'regen', s = wetter === 'schnee'; regen.visible = r; schnee.visible = s; if (!r && !s) return;
    const n = r ? NR : NS, v = r ? 15 : 1.25, d = dachInfo;
    for (let i = 0; i < n; i++) { py[i] -= v * dt * (.8 + (i % 5) * .08); if (s) px[i] += Math.sin(t * .8 + i) * .25 * dt;
      const unter = Math.abs(px[i]) < d.B / 2 + .1 && pz[i] > -.2 && pz[i] < d.T + .15 && py[i] < d.H + .45;
      if (py[i] < 0 || unter) { py[i] = 9 + Math.random() * 4; px[i] = (Math.random() - .5) * 30; pz[i] = (Math.random() - .5) * 30 + 3; }
      if (r) { const o = i * 6; rPos[o] = px[i]; rPos[o + 1] = py[i]; rPos[o + 2] = pz[i]; rPos[o + 3] = px[i] + .04; rPos[o + 4] = py[i] + .42; rPos[o + 5] = pz[i]; }
      else { const o = i * 3; sPos[o] = px[i]; sPos[o + 1] = py[i]; sPos[o + 2] = pz[i]; } }
    (r ? regen : schnee).geometry.attributes.position.needsUpdate = true; }
  const massEl = $('[data-mass]'); let marken = [];

  function kasten(w, h, d, mat, x, y, z, schatten) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = schatten !== false; m.receiveShadow = true; gruppe.add(m); return m; }
  function glaswand(w, h, d, x, y, z, teile, entlangZ) {
    const g = kasten(w, h, d, M.glas, x, y, z, false); g.castShadow = false;
    const n = teile, lang = entlangZ ? d : w;
    for (let i = 0; i <= n; i++) { const p = -lang / 2 + lang * i / n; kasten(entlangZ ? .04 : .035, h, entlangZ ? .035 : .04, M.rahmen, x + (entlangZ ? 0 : p), y, z + (entlangZ ? p : 0)); }
    kasten(entlangZ ? .05 : w, .05, entlangZ ? d : .05, M.rahmen, x, y - h / 2 + .025, z); kasten(entlangZ ? .05 : w, .05, entlangZ ? d : .05, M.rahmen, x, y + h / 2 - .025, z);
  }
  function masslinie(a, b, txt) { const g = new THREE.BufferGeometry().setFromPoints([a, b]); gruppe.add(new THREE.Line(g, M.linie));
    [a, b].forEach(p => { const k = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xF4B81C })); k.position.copy(p); gruppe.add(k); });
    const el = document.createElement('span'); el.textContent = txt; massEl.appendChild(el); marken.push({ el, p: a.clone().add(b).multiplyScalar(.5) }); }

  function baue(z) {
    gruppe.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); }); gruppe.clear(); massEl.textContent = ''; marken = [];
    const B = z.b, T = z.t, frei = z.art === 'carport' || z.aufbau === 'frei', flach = z.art === 'lamelle' || z.art === 'carport' || z.art === 'skyview';
    const Hb = z.h, H = Math.max(1.85, flach ? Hb - .04 : Hb - Math.tan(z.neigung * Math.PI / 180) * T), a = Math.atan2(Hb - H, T), L = Math.hypot(T, Hb - H), st = .11;
    M.rahmen.color.setHex(FARBE[z.farbe][1]);
    const terr = new THREE.Mesh(new THREE.BoxGeometry(B + 2.4, .06, T + 2), z.art === 'carport' ? M.pflaster : M.boden); wdh(M.boden, (B + 2.4) / 2.2, (T + 2) / 2.2); wdh(M.pflaster, (B + 2.4) / 1.6, (T + 2) / 1.6); terr.position.set(0, 0, T / 2 + .3); terr.receiveShadow = true; gruppe.add(terr);
    if (!frei) { const wh = Math.max(3.3, Hb + .7);
      kasten(B + 3.4, wh, .3, z.fassade === 'klinker' ? M.klinker : M.putz, 0, wh / 2, -.15); wdh(M.putz, (B + 3.4) / 2.4, wh / 2.4); wdh(M.klinker, (B + 3.4) / 1.5, wh / 1.5);
      const fb = Math.min(B * .5, 2.6); kasten(fb, 2.1, .06, M.fenster, 0, 1.08, .01, false); kasten(fb + .12, .08, .1, M.rahmen, 0, 2.17, .02);
      kasten(.07, 2.1, .09, M.rahmen, -fb / 2, 1.08, .02); kasten(.07, 2.1, .09, M.rahmen, fb / 2, 1.08, .02); kasten(.06, 2.1, .09, M.rahmen, 0, 1.08, .02);
      kasten(B + 3.44, .32, .34, M.sockel, 0, .16, -.15);
      [-1, 1].forEach(si => { const fx = si * (B / 2 + 1.0); kasten(.9, 1.2, .06, M.fenster, fx, 1.6, .01, false); kasten(1.0, .07, .1, M.rahmen, fx, 2.24, .02); kasten(1.06, .05, .16, M.sockel, fx, .98, .04); });
      kasten(B + 3.4, wh, 5, z.fassade === 'klinker' ? M.klinker : M.putz, 0, wh / 2, -2.8); { const dz = kasten(B + 4.4, .2, 3.8, M.dachz, 0, wh + .95, -1.3); dz.rotation.x = .5; }
      if (z.vorsprung) kasten(B + 3.8, .14, .7, new THREE.MeshStandardMaterial({ color: 0x4a4f55, roughness: .8 }), 0, wh + .07, .15); }
    const n = Math.max(2, Math.ceil(B / 3.6) + 1);
    for (let i = 0; i < n; i++) { const x = -B / 2 + st / 2 + (B - st) * i / (n - 1); kasten(st, H, st, M.rahmen, x, H / 2, T - st / 2); if (frei) kasten(st, Hb, st, M.rahmen, x, Hb / 2, st / 2); }
    kasten(B, .17, st, M.rahmen, 0, H + .085, T - st / 2); kasten(B + .04, .1, .09, M.rahmen, 0, H + .1, T + .03);
    for (let i = 0; i < n; i++) { const x = -B / 2 + st / 2 + (B - st) * i / (n - 1); kasten(st + .08, .015, st + .08, M.rahmen, x, .038, T - st / 2, false); }
    const kuebel = (x, zz, hh) => { if (MOD.pflanze2) { setz(MOD.pflanze2, x, zz, 1.3, 'h'); return; } kasten(.5, .5, .5, M.topf, x, .28, zz); const g = new THREE.Mesh(new THREE.SphereGeometry(hh, 12, 10), M.gruen); g.position.set(x, .55 + hh * .8, zz); g.scale.y = 1.25; g.castShadow = true; gruppe.add(g); };
    if (z.art === 'carport') { const car = (x) => { if (MOD.auto) { setz(MOD.auto, x, T / 2, 4.5, 'l'); return; } kasten(1.8, .55, 4.3, M.auto, x, .62, T / 2); kasten(1.6, .5, 2.2, M.fenster, x, 1.12, T / 2 - .2); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .24, 20), M.reifen); r.rotation.z = Math.PI / 2; r.position.set(x + q[0] * .86, .33, T / 2 + q[1] * 1.35); r.castShadow = true; gruppe.add(r); }); };
      if (T >= 4.6) { if (B >= 5.4) { car(-B / 4); car(B / 4); } else car(0); } }
    else { kuebel(-B / 2 - .65, T + .2, .34); kuebel(B / 2 + .65, T + .2, .3);
      if (B >= 3 && T >= 2.6 && MOD.tischset) { setz(MOD.tischset, 0, T * .55, 0, ''); } else if (B >= 3 && T >= 2.6) { const tz = T * .55; kasten(1.6, .05, .9, M.holz, 0, .74, tz); [[-.7, -.35], [.7, -.35], [-.7, .35], [.7, .35]].forEach(q => kasten(.06, .72, .06, M.topf, q[0], .37, tz + q[1]));
        [[-.45, -.85], [.45, -.85], [-.45, .85], [.45, .85]].forEach(q => { kasten(.46, .06, .46, M.moebel, q[0], .45, tz + q[1]); kasten(.46, .5, .05, M.moebel, q[0], .72, tz + q[1] + Math.sign(q[1]) * .22); kasten(.4, .42, .4, M.topf, q[0], .22, tz + q[1], false); }); } }
    for (let i = -3; i <= 3; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), M.gruen); g.position.set(i * 2.6 + (i % 2) * .4, .7, T + 7 + (i % 2)); g.scale.set(1.3, 1, 1); g.castShadow = true; gruppe.add(g); } kasten(B, .17, .07, M.rahmen, 0, Hb + .085, frei ? st / 2 : .035);
    const yM = (H + Hb) / 2 + .17;
    const sparren = flach ? 2 : Math.max(2, Math.round(B / .85) + 1);
    for (let i = 0; i < sparren; i++) { const x = -B / 2 + .035 + (B - .07) * i / (sparren - 1); const s = kasten(.07, .12, L, M.rahmen, x, yM, T / 2); s.rotation.x = a;
      if (z.led) for (let k = 1; k <= 3; k++) { const p = k / 4, led = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 10), M.led); led.position.set(x, Hb + .1 - (Hb - H) * p, T * p); gruppe.add(led); } }
    if (z.art === 'lamelle') { const nl = Math.max(13, Math.round(T / .2)), w = (T - .16) / nl;
      for (let i = 0; i < nl; i++) { const l = kasten(B - .16, .025, w * .96, M.rahmen, 0, yM + .02, .08 + w * (i + .5)); l.rotation.x = z.winkel * Math.PI / 180; } }
    else if (z.art === 'carport') { kasten(B + .3, .14, T + .3, M.rahmen, 0, yM + .1, T / 2); }
    else { const mat = M.glas.clone(); if (z.dach === 'matt') { mat.opacity = .72; mat.color.setHex(0xf4f7f8); mat.roughness = .7; } if (z.dach === 'sonne') { mat.opacity = .5; mat.color.setHex(0x51708a); } if (z.dach === 'steg') { mat.opacity = .62; mat.color.setHex(0xe6eef2); mat.roughness = .5; }
      const d = kasten(B - .04, .02, L, mat, 0, yM + .08, T / 2, z.dach !== 'klar'); d.rotation.x = a; }
    if (z.art !== 'carport') {
      const voll = z.art === 'winter';
      const li = voll && z.links === 'offen' ? 'fest' : z.links, re = voll && z.rechts === 'offen' ? 'fest' : z.rechts, fr = voll && z.front === 'offen' ? 'schiebe' : z.front;
      const wand = (typ, pos) => { if (typ === 'offen') return; const lr = pos !== 'v', x = pos === 'l' ? -B / 2 + .06 : pos === 'r' ? B / 2 - .06 : 0;
        if (typ === 'markise') { if (lr) { kasten(.13, .13, T - st, M.rahmen, x, H - .07, T / 2); kasten(.012, H * .78, T - st - .12, M.tuch, x, H - .13 - H * .39, T / 2); kasten(.04, .04, T - st - .08, M.rahmen, x, H - .13 - H * .78, T / 2); }
          else { kasten(B - st * 2, .13, .13, M.rahmen, 0, H - .07, T - st / 2); kasten(B - st * 2 - .12, H * .78, .012, M.tuch, 0, H - .13 - H * .39, T - st / 2); kasten(B - st * 2 - .08, .04, .04, M.rahmen, 0, H - .13 - H * .78, T - st / 2); } return; }
        if (lr) glaswand(.02, H, T - st, x, H / 2, T / 2, typ === 'schiebe' ? 4 : 2, true); else glaswand(B - st * 2, H, .02, 0, H / 2, T - st / 2, typ === 'schiebe' ? Math.max(3, Math.round(B / 1.1)) : 2, false); };
      wand(li, 'l'); wand(re, 'r'); wand(fr, 'v');
      if (z.markise !== 'ohne') { const yo = z.markise === 'auf' ? .36 : -.08; kasten(B - .2, .13, .16, M.rahmen, 0, Hb + yo + .02, .12);
        if (z.aus > .02) { const len = (L - .3) * z.aus; const m = kasten(B - .25, .012, len, M.tuch, 0, 0, 0, true); m.rotation.x = a; m.position.set(0, Hb + yo - Math.sin(a) * (len / 2 + .1), Math.cos(a) * (len / 2 + .1)); } }
      if (z.heiz) kasten(.7, .09, .14, M.heiz, 0, Hb - .25, frei ? .2 : .1);
    }
    if (z.art === 'skyview') { kasten(.07, .24, T, M.rahmen, -B / 2 + .035, H + .12, T / 2); kasten(.07, .24, T, M.rahmen, B / 2 - .035, H + .12, T / 2); kasten(B, .24, .07, M.rahmen, 0, H + .12, T - .035); }
    for (let i = 0; i < z.lsp; i++) { kasten(.13, .2, .13, M.topf, -B / 2 + .5 + (B - 1) * (z.lsp > 1 ? i / (z.lsp - 1) : .5), Hb - .2, (i % 2 ? T - .3 : .3)); }
    {
    }
    if (z.mass) { masslinie(new THREE.Vector3(-B / 2, .05, T + .7), new THREE.Vector3(B / 2, .05, T + .7), de(B, 1) + ' m'); masslinie(new THREE.Vector3(B / 2 + .7, .05, 0), new THREE.Vector3(B / 2 + .7, .05, T), de(T, 1) + ' m'); masslinie(new THREE.Vector3(-B / 2 - .5, 0, T), new THREE.Vector3(-B / 2 - .5, H, T), de(H, 2) + ' m'); }
    ctl.target.set(0, H * .55, T * .5); warm.position.set(0, H - .2, T * .5); dachInfo = { B: B, T: T, H: H };
    const baum = (x, zz, h) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.14, .2, h, 8), M.stamm); s.position.set(x, h / 2, zz); s.castShadow = true; gruppe.add(s);
      [[0, h + .5, 1.25], [.5, h + .1, .95], [-.45, h + .2, .9]].forEach(q => { const g = new THREE.Mesh(new THREE.SphereGeometry(q[2], 12, 10), M.gruen); g.position.set(x + q[0], q[1], zz + q[0] * .4); g.castShadow = true; gruppe.add(g); }); };
    baum(-B / 2 - 4.2, T + 3.5, 2.6); baum(B / 2 + 4.6, T + 1.5, 3.1); baum(B / 2 + 2.5, T + 8, 2.3); baum(-B / 2 - 1.5, T + 9, 2.8);
    if (wetter === 'schnee') { if (z.art !== 'lamelle' || z.winkel < 25) { const sl = kasten(B + .06, .09, L + .06, M.schneeM, 0, yM + .16, T / 2, false); sl.rotation.x = a; }
      const sb = new THREE.Mesh(new THREE.BoxGeometry(B + 2.4, .05, 1.4), M.schneeM); sb.position.set(0, .06, T + 1.0); sb.receiveShadow = true; gruppe.add(sb); }
  }
  const TAG = new THREE.Color(0xbfdcf0), ABEND = new THREE.Color(0xf0b184), NACHT = new THREE.Color(0x0B1524), farbe = new THREE.Color();
  function licht(z) {
    const t = z.zeit, tag = Math.max(0, Math.sin((t - 6) / 14 * Math.PI)), nacht = t < 6.2 || t > 20.3;
    const az = (t - 13) / 7 * 1.25, hoehe = .12 + tag * 1.0;
    sonne.position.set(Math.sin(az) * 14, Math.sin(hoehe) * 16 + .5, Math.cos(az) * 9 + 6); sonne.target.position.set(0, 0, z.t / 2);
    sonne.castShadow = z.schatten; sonne.intensity = nacht ? 0 : .5 + tag * 2.3; sonne.color.setHex(tag < .45 ? 0xffc38a : 0xfff2d6); hemi.intensity = nacht ? .16 : .45 + tag * .75;
    if (nacht) farbe.copy(NACHT); else farbe.copy(ABEND).lerp(TAG, Math.min(1, tag * 1.6));
    himmelMat.uniforms.unten.value.copy(farbe); himmelMat.uniforms.oben.value.copy(nacht ? NACHT : farbe).lerp(new THREE.Color(nacht ? 0x05080f : 0x3f86c9), nacht ? .6 : Math.min(1, tag * 1.2)); scene.background = null; scene.environmentIntensity = nacht ? .08 : .35 + tag * .65; M.rasen.color.setHex(nacht ? 0x1c2a22 : 0x7f9a6a);
    if (wetter !== 'sonne' && !nacht) { const rg = wetter === 'regen'; himmelMat.uniforms.unten.value.setHex(rg ? 0x9ba8b4 : 0xd9e0e6); himmelMat.uniforms.oben.value.setHex(rg ? 0x55636f : 0xa7b3be); sonne.intensity *= .3; scene.environmentIntensity *= .7; }
    M.rasen.color.setHex(nacht ? 0x3a463d : wetter === 'schnee' ? 0xe9eef2 : wetter === 'regen' ? 0x86a86c : 0x9cc878); { const rm = wetter === 'schnee' && !nacht ? null : rasenMap; if (M.rasen.map !== rm) { M.rasen.map = rm; M.rasen.needsUpdate = true; } } M.boden.roughness = wetter === 'regen' ? .28 : .9; M.boden.metalness = wetter === 'regen' ? .25 : 0;
    scene.fog.color.copy(himmelMat.uniforms.unten.value); scene.fog.near = wetter === 'sonne' ? 24 : 12; scene.fog.far = wetter === 'sonne' ? 80 : 46;
    { const echt = !!hdrTex && wetter === 'sonne' && !nacht; scene.background = null; himmel.visible = true; scene.environment = echt ? hdrEnv : gradEnv; if (echt) { scene.fog.color.setHex(tag < .45 ? 0xd9b9a0 : 0xcfdde8); scene.environmentIntensity = .25 + tag * .85; } }
    M.fenster.emissive.setHex(0xffd9a0); M.fenster.emissiveIntensity = nacht ? .55 : 0;
    const an = nacht || tag < .35; warm.intensity = z.led && an ? 14 : 0; M.led.emissiveIntensity = z.led && an ? 3 : .4; M.heiz.emissiveIntensity = z.heiz && an ? 1.6 : 0;
  }
  function groesse() { const w = buehne.clientWidth, h = buehne.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const v = new THREE.Vector3(); let sichtbar = true;
  function bild() { requestAnimationFrame(bild); if (!sichtbar || document.hidden) return;
    const jetzt = performance.now(), dt = Math.min(.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt; wetterLauf(dt, jetzt / 1000);
    if (aufbau.length) { let fertig = true; aufbau.forEach(o => { const p = Math.max(0, Math.min(1, (jetzt - o.userData.t0) / 600)); if (p < 1) fertig = false; o.visible = p > 0; const e = 1 - Math.pow(1 - p, 3); o.position.y = o.userData.y + 2.4 * (1 - e); }); if (fertig) aufbau = []; }
    if (einflug) { const p = Math.min(1, (jetzt - einflug) / 2400), e = 1 - Math.pow(1 - p, 3); if (!app.classList.contains('beruehrt')) cam.position.set(15 - 7.5 * e, 9 - 4.8 * e, 21 - 11.5 * e); if (p >= 1 || app.classList.contains('beruehrt')) einflug = 0; }
    ctl.update(); renderer.render(scene, cam);
    const w = buehne.clientWidth, h = buehne.clientHeight; marken.forEach(m => { v.copy(m.p).project(cam); m.el.style.transform = 'translate(-50%,-50%) translate(' + ((v.x * .5 + .5) * w).toFixed(1) + 'px,' + ((-v.y * .5 + .5) * h).toFixed(1) + 'px)'; }); }
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { sichtbar = es[0].isIntersecting; }).observe(buehne);
  function neu() { const z = lies(); anzeigen(z); baue(z); licht(z);
    const key = z.art + z.aufbau + wetter; if (key !== letzteArt) { if (letzteArt && letzteArt.slice(0, -wetter.length) !== key.slice(0, -wetter.length) || !letzteArt) { const t0 = performance.now(); aufbau = gruppe.children.slice(); aufbau.forEach((o, i) => { o.userData.y = o.position.y; o.userData.t0 = t0 + Math.min(i, 110) * 11; o.visible = false; }); } letzteArt = key; } }
  form.addEventListener('input', neu); form.addEventListener('change', neu);
  $('[data-zeit]').addEventListener('input', neu);
  ['[data-masse]', '[data-schatten]'].forEach(q => $(q).addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); neu(); }));
  $$('[data-w3]').forEach(b => b.addEventListener('click', () => { wetter = b.getAttribute('data-w3'); $$('[data-w3]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); neu(); }));
  $('[data-nacht]').addEventListener('click', e => { const b = e.currentTarget, an = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', an ? 'true' : 'false'); $('[data-zeit]').value = an ? 21.75 : 13; neu(); });
  window.addEventListener('resize', groesse); if (window.ResizeObserver) new ResizeObserver(groesse).observe(buehne);
  groesse(); neu(); zeig(0); bild(); knoepfe(renderer);

  function knoepfe(r) {
    $('[data-fotos]').addEventListener('change', e => { fotos = []; const vor = $('[data-fotovorschau]'); vor.textContent = '';
      Array.from(e.target.files).slice(0, 3).forEach(f => { if (!/^image\/(png|jpeg)$/.test(f.type)) return; const u = URL.createObjectURL(f), im = new Image();
        im.onload = () => { const c = document.createElement('canvas'), q = Math.min(1, 520 / im.width); c.width = Math.round(im.width * q); c.height = Math.round(im.height * q); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', .72); fotos.push(d); const v = new Image(); v.src = d; v.alt = 'Baustellenbild'; vor.appendChild(v); URL.revokeObjectURL(u); anzeigen(lies()); }; im.src = u; }); });
    $('[data-merken]').addEventListener('click', e => { try { const z = lies(); delete z.zeit; delete z.mass; delete z.schatten; localStorage.setItem('w13-konf2', JSON.stringify(z)); e.currentTarget.textContent = 'Gemerkt'; } catch (er) {} });
    form.addEventListener('submit', e => { e.preventDefault(); const z = lies(); let foto = '';
      if (r) { try { r.render(scene, cam); const c = document.createElement('canvas'), q = canvas.height / canvas.width; c.width = 720; c.height = Math.round(720 * q); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); foto = c.toDataURL('image/jpeg', .8); } catch (er) {} }
      const MAP = { terrasse: 'lamelle', skyview: 'lamelle', lamelle: 'lamelle', carport: 'carport', winter: 'winter' };
      try { sessionStorage.setItem('w13-plan', JSON.stringify({ text: text(z).join('. ') + '. Dachfläche rund ' + de(z.b * z.t, 1) + ' m².', art: MAP[z.art], bild: foto, fotos: fotos })); } catch (er) {}
      if (window.w13Wechsel) window.w13Wechsel('kontakt.html'); else window.location.href = 'kontakt.html'; });
  }
}
