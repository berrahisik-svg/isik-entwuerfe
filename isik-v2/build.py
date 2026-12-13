"""Neue isikdesigns.de, Entwurf v2: drei Richtungen (A Plutarch, B Monologue, C Baseform) plus gemeinsame Fallseiten.
Aufruf: python3 build.py   (erzeugt HTML unter isik-v2/, Bilder liegen schon in assets/img als webp)"""
import os, glob, html, json
from PIL import Image
from content import CASES, LEISTUNGEN, ZAHLEN, NAMEN, WEBSITES_REIHENFOLGE

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = '/isik-v2'
V = 'v5'
KONTAKT = 'https://www.isikdesigns.de/kontakt'
TEL, TEL_SHOW, MAIL = '+491715316598', '0171 5316598', 'info@isikdesigns.de'
esc = html.escape

IC = {
 'tel': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/></svg>',
 'mail': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4 7.4V17h16V7.4z"/></svg>',
 'pin': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5z"/></svg>',
 'pfeil': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12.2l-5-5L13.6 5.6 21 13l-7.4 7.4-1.4-1.4 5-5H5z" transform="translate(0 -1)"/></svg>',
}

_dims = {}
POS = {}
def dims(folder, name):
    k = (folder, name)
    if k not in _dims:
        with Image.open(f'{ROOT}/assets/img/{folder}/{name}-1600.webp') as im:
            _dims[k] = im.size
    return _dims[k]

def img(folder, name, alt, cls='', sizes='100vw', lazy=True, pos=None):
    w, h = dims(folder, name)
    if pos:
        k = 'op' + pos.replace('%', '').replace(' ', '-')
        POS[k] = pos
        cls = (cls + ' ' + k).strip()
    st = ''
    return (f'<img class="{cls}" src="{BASE}/assets/img/{folder}/{name}-1600.webp" '
            f'srcset="{BASE}/assets/img/{folder}/{name}-800.webp 800w, {BASE}/assets/img/{folder}/{name}-1600.webp 1600w" '
            f'sizes="{sizes}" width="{w}" height="{h}" alt="{esc(alt)}"{" loading=\"lazy\" decoding=\"async\"" if lazy else ""}{st}>')

def bilder(case):
    out = []
    for o in case['ordner']:
        fs = sorted(glob.glob(f'{ROOT}/assets/img/{o}/*-1600.webp'))
        names = [os.path.basename(f)[:-10] for f in fs]
        if o == 'websites':
            names = [n for n in WEBSITES_REIHENFOLGE if n in names]
        out += [(o, n) for n in names]
    return out

def words(t):
    return ' '.join(f'<span class="w"><span>{esc(x)}</span></span>' for x in t.split())

LOGO = open(f'{ROOT}/assets/logo.svg').read().replace('<svg ', '<svg class="logo" role="img" aria-label="Isik Designs" ', 1)

def head(title, desc, css, body_cls):
    return f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><meta name="robots" content="noindex,nofollow">
<link rel="preload" href="{BASE}/assets/fonts/big-shoulders-display-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{BASE}/assets/css/base.css?v={V}"><link rel="stylesheet" href="{BASE}/assets/css/pos.css?v={V}">{''.join(f'<link rel="stylesheet" href="{BASE}/assets/css/{c}.css?v={V}">' for c in css)}
<script src="{BASE}/assets/js/head.js?v={V}"></script></head><body class="{body_cls}">'''

def nav(home):
    return f'''<header class="top"><a class="top__logo" href="{home}">{LOGO}</a>
<nav class="top__nav" aria-label="Hauptmenü"><a href="{BASE}/arbeiten/">Arbeiten</a><a href="{home}#leistungen">Leistungen</a><a href="{home}#studio">Studio</a><a href="{home}#kontakt">Kontakt</a></nav>
<a class="btn" href="{KONTAKT}">Projekt anfragen</a></header>'''

def foot(home):
    return f'''<section class="kontakt" id="kontakt"><div class="wrap">
<h2 class="kontakt__h">{words("Lass uns etwas Großes bauen.")}</h2>
<div class="kontakt__row"><a class="btn btn--big" href="{KONTAKT}">Projekt anfragen</a>
<ul class="kontakt__l"><li>{IC["tel"]}<a href="tel:{TEL}">{TEL_SHOW}</a></li><li>{IC["mail"]}<a href="mailto:{MAIL}">{MAIL}</a></li><li>{IC["pin"]}<span>Karlstraße 3, 76437 Rastatt</span></li></ul></div></div></section>
<footer class="foot"><div class="wrap foot__in"><span>© 2026 Isik Designs</span><span class="foot__l"><a href="https://www.isikdesigns.de/impressum">Impressum</a><a href="https://www.isikdesigns.de/datenschutz">Datenschutz</a></span></div></footer>
<script src="{BASE}/assets/js/gsap.min.js"></script><script src="{BASE}/assets/js/ScrollTrigger.min.js"></script><script src="{BASE}/assets/js/lenis.min.js"></script>
<script src="{BASE}/assets/js/app.js?v={V}"></script></body></html>'''

def leistungen():
    li = ''.join(f'<li class="rv"><h3>{esc(t)}</h3><p>{esc(d)}</p></li>' for t, d in LEISTUNGEN)
    zl = ''.join(f'<li class="rv"><b>{esc(z)}</b><span>{esc(t)}</span></li>' for z, t in ZAHLEN)
    return f'''<section class="leist" id="leistungen"><div class="wrap">
<h2 class="sec__h">{words("Was wir machen")}</h2><ul class="leist__l">{li}</ul></div></section>
<section class="zahlen"><div class="wrap"><ul class="zahlen__l">{zl}</ul></div></section>
<section class="studio" id="studio"><div class="wrap studio__in">
<h2 class="sec__h">{words("Ein Studio aus Rastatt.")}</h2>
<div class="studio__t rv"><p>Isik Designs ist das Studio von Berrah Isik. Wir arbeiten für Künstler mit Nummer-eins-Hits, für Sportler und Events auf großer Bühne und für Betriebe aus der Region, die mehr Kunden und Mitarbeiter wollen.</p>
<p>Bei uns bekommst du alles aus einer Hand: Marke, Kampagne, Website und Video. Ein fester Ansprechpartner, kurze Wege, schnelle Ergebnisse.</p></div>
<ul class="namen rv">{''.join(f'<li>{esc(n)}</li>' for n in NAMEN)}</ul></div></section>'''

def hero_txt():
    return ('Wir gestalten Cover, Kampagnen, Marken und Websites. Für RAF Camora, Dennis Schröder und The LGCY Series '
            'genauso wie für Betriebe aus der Region.')

# ---------- A: Plutarch (Kino, Vollbild pro Projekt) ----------
def page_a():
    home = f'{BASE}/a/'
    top = [c for c in CASES if c['top']]
    rest = [c for c in CASES if not c['top']]
    scenes = ''
    for i, c in enumerate(top):
        f, n, pos = c['titel']
        scenes += f'''<section class="scene"><a class="scene__a" href="{BASE}/arbeiten/{c["slug"]}/" aria-label="{esc(c["name"])} ansehen">
<div class="scene__img">{img(f, n, c["name"], "tb", lazy=i > 0, pos=pos)}</div>
<div class="scene__meta"><span>{esc(c["kat"])}</span><span>{esc(c["jahr"])}</span></div>
<h2 class="scene__h">{esc(c["name"])}</h2><span class="scene__more">Projekt ansehen {IC["pfeil"]}</span></a></section>'''
    more = ''.join(f'<li class="rv"><a href="{BASE}/arbeiten/{c["slug"]}/"><span class="more__n">{esc(c["name"])}</span><span class="more__k">{esc(c["kat"])}</span></a></li>' for c in rest)
    body = f'''{nav(home)}<main>
<section class="ahero"><div class="wrap"><h1 class="ahero__h"><span class="ahero__l">{words("Isik")}</span><span class="ahero__l">{words("Designs")}</span></h1>
<div class="ahero__row"><p class="ahero__p rv">{esc(hero_txt())}</p><a class="ahero__down" href="#arbeiten">Arbeiten {IC["pfeil"]}</a></div></div></section>
<div id="arbeiten" class="scenes">{scenes}</div>
<section class="more"><div class="wrap"><h2 class="sec__h">{words("Weitere Arbeiten")}</h2><ul class="more__l">{more}</ul>
<a class="more__all" href="{BASE}/arbeiten/">Alle Arbeiten {IC["pfeil"]}</a></div></section>
{leistungen()}</main>{foot(home)}'''
    return head('Isik Designs: Design und Werbung aus Rastatt', 'Cover, Kampagnen, Marken und Websites für Künstler, Sportler und Unternehmen. Isik Designs aus Rastatt.', ['a'], 'is-a') + body

# ---------- B: Monologue (Liste, Bild folgt der Maus) ----------
def page_b():
    home = f'{BASE}/b/'
    rows = ''
    for i, c in enumerate(CASES):
        f, n, pos = c['titel']
        rows += f'''<li class="row"><a href="{BASE}/arbeiten/{c["slug"]}/"><span class="row__n">{esc(c["name"])}</span>
<span class="row__k">{esc(c["kat"])}</span><span class="row__j">{esc(c["jahr"])}</span>
<span class="row__img">{img(f, n, "", "tb", sizes="(min-width:900px) 420px, 30vw", pos=pos)}</span></a></li>'''
    body = f'''{nav(home)}<main>
<section class="bhero"><div class="wrap"><h1 class="bhero__h">{words("Design für Künstler, Sportler und Unternehmen.")}</h1>
<p class="bhero__p rv">{esc(hero_txt())} Aus Rastatt.</p></div></section>
<section class="list" id="arbeiten"><div class="wrap"><div class="list__head"><span>Projekt</span><span>Bereich</span><span>Jahr</span></div><ul class="list__l">{rows}</ul></div>
<div class="cursor" aria-hidden="true"></div></section>
{leistungen()}</main>{foot(home)}'''
    return head('Isik Designs: Arbeiten', 'Cover, Kampagnen, Marken und Websites für Künstler, Sportler und Unternehmen. Isik Designs aus Rastatt.', ['b'], 'is-b') + body

# ---------- C: Baseform (Vollbild-Foto, Raster) ----------
def page_c():
    home = f'{BASE}/c/'
    first = CASES[0]
    f, n, pos = first['titel']
    tiles = ''
    for i, c in enumerate(CASES[:14]):
        tf, tn, tpos = c['titel']
        tiles += f'''<li class="tile t{i % 6}"><a href="{BASE}/arbeiten/{c["slug"]}/"><span class="tile__img">{img(tf, tn, c["name"], "tb", sizes="(min-width:900px) 50vw, 100vw", pos=tpos)}</span>
<span class="tile__cap"><b>{esc(c["name"])}</b><span>{esc(c["leistung"])}</span></span></a></li>'''
    body = f'''{nav(home)}<main>
<section class="chero"><div class="chero__img">{img(f, n, first["name"], "tb", lazy=False, pos=pos)}</div>
<div class="chero__txt wrap"><p class="chero__k">Art Direction, Kampagnen, Marken, Websites</p><h1 class="chero__h">{words("Isik Designs")}</h1>
<p class="chero__p rv">{esc(hero_txt())}</p></div></section>
<section class="grid" id="arbeiten"><div class="wrap"><div class="grid__head"><h2 class="sec__h">{words("Ausgewählte Arbeiten")}</h2><a href="{BASE}/arbeiten/">Alle Arbeiten {IC["pfeil"]}</a></div>
<ul class="grid__l">{tiles}</ul></div></section>
{leistungen()}</main>{foot(home)}'''
    return head('Isik Designs: Studio für Design und Werbung', 'Cover, Kampagnen, Marken und Websites für Künstler, Sportler und Unternehmen. Isik Designs aus Rastatt.', ['c'], 'is-c') + body

# ---------- M: Mix aus A, B und C ----------
def page_m():
    home = f'{BASE}/m/'
    top = [c for c in CASES if c['top']]
    f, n, pos = top[0]['titel']
    scenes = ''
    for i, c in enumerate(top[1:]):
        sf, sn, spos = c['titel']
        scenes += f'''<section class="scene"><a class="scene__a" href="{BASE}/arbeiten/{c["slug"]}/" aria-label="{esc(c["name"])} ansehen">
<div class="scene__img">{img(sf, sn, c["name"], "tb", pos=spos)}</div>
<div class="scene__meta"><span>{esc(c["kat"])}</span><span>{esc(c["jahr"])}</span></div>
<h2 class="scene__h">{esc(c["name"])}</h2><span class="scene__more">Projekt ansehen {IC["pfeil"]}</span></a></section>'''
    rows = ''
    for c in CASES:
        rf, rn, rpos = c['titel']
        rows += f'''<li class="row"><a href="{BASE}/arbeiten/{c["slug"]}/"><span class="row__n">{esc(c["name"])}</span>
<span class="row__k">{esc(c["kat"])}</span><span class="row__j">{esc(c["jahr"])}</span>
<span class="row__img">{img(rf, rn, "", "tb", sizes="(min-width:900px) 420px, 30vw", pos=rpos)}</span></a></li>'''
    body = f'''{nav(home)}<main>
<section class="chero"><a class="chero__a" href="{BASE}/arbeiten/{top[0]["slug"]}/" aria-label="{esc(top[0]["name"])} ansehen"><div class="chero__img">{img(f, n, top[0]["name"], "tb", lazy=False, pos=pos)}</div></a>
<div class="chero__txt wrap"><p class="chero__k">Art Direction, Kampagnen, Marken, Websites</p><h1 class="chero__h">{words("Isik Designs")}</h1>
<div class="ahero__row"><p class="chero__p rv">{esc(hero_txt())}</p><a class="ahero__down" href="#arbeiten">Arbeiten {IC["pfeil"]}</a></div></div></section>
<section class="bhero mstate"><div class="wrap"><h2 class="bhero__h">{words("Design für Künstler, Sportler und Unternehmen.")}</h2></div></section>
<div id="arbeiten" class="scenes">{scenes}</div>
<section class="list mlist"><div class="wrap"><h2 class="sec__h">{words("Alle Arbeiten")}</h2><div class="list__head"><span>Projekt</span><span>Bereich</span><span>Jahr</span></div><ul class="list__l">{rows}</ul></div>
<div class="cursor" aria-hidden="true"></div></section>
{leistungen()}</main>{foot(home)}'''
    return head('Isik Designs: Design und Werbung aus Rastatt', 'Cover, Kampagnen, Marken und Websites für Künstler, Sportler und Unternehmen. Isik Designs aus Rastatt.', ['a', 'b', 'c', 'm'], 'is-m') + body

# ---------- gemeinsame Seiten ----------
def page_case(i, c):
    home = f'{BASE}/'
    f, n, pos = c['titel']
    bs = bilder(c)
    items = ''
    for j, (o, b) in enumerate(bs):
        w, h = dims(o, b)
        form = 'quer' if w / h > 1.15 else ('hoch' if w / h < 0.87 else 'quad')
        if c['slug'] == 'logos':
            form = 'logo'
        items += f'<li class="work work--{form} rv">{img(o, b, c["name"] + " Arbeit " + str(j + 1), "", sizes="(min-width:900px) 60vw, 100vw")}</li>'
    nxt = CASES[(i + 1) % len(CASES)]
    nf, nn, npos = nxt['titel']
    body = f'''{nav(home)}<main>
<section class="case__hero"><div class="case__img">{img(f, n, c["name"], "tb", lazy=False, pos=pos)}</div>
<div class="wrap case__ht"><p class="case__k">{esc(c["kat"])}</p><h1 class="case__h">{words(c["name"])}</h1></div></section>
<section class="case__info"><div class="wrap case__grid"><dl class="case__meta rv"><div><dt>Leistung</dt><dd>{esc(c["leistung"])}</dd></div><div><dt>Jahr</dt><dd>{esc(c["jahr"])}</dd></div><div><dt>Arbeiten</dt><dd>{len(bs)}</dd></div></dl>
<p class="case__intro rv">{esc(c["intro"])}</p></div></section>
<section class="works"><div class="wrap"><ul class="works__l works--{c["slug"]}">{items}</ul></div></section>
<a class="next" href="{BASE}/arbeiten/{nxt["slug"]}/"><span class="next__img">{img(nf, nn, "", "tb", pos=npos)}</span><span class="next__t"><span>Nächstes Projekt</span><b>{esc(nxt["name"])}</b></span></a>
</main>{foot(home)}'''
    return head(f'{c["name"]}: {c["leistung"]} | Isik Designs', c['intro'][:155], ['case'], 'is-case') + body

def page_all():
    home = f'{BASE}/'
    cards = ''
    for c in CASES:
        f, n, pos = c['titel']
        cards += f'''<li class="card rv"><a href="{BASE}/arbeiten/{c["slug"]}/"><span class="card__img">{img(f, n, c["name"], "tb", sizes="(min-width:900px) 33vw, 100vw", pos=pos)}</span>
<span class="card__t"><b>{esc(c["name"])}</b><span>{esc(c["kat"])}, {esc(c["jahr"])}</span></span></a></li>'''
    body = f'''{nav(home)}<main><section class="allh"><div class="wrap"><h1 class="allh__h">{words("Arbeiten")}</h1>
<p class="allh__p rv">Von Künstlern und Sportlern bis zu Betrieben aus der Region. Ein Klick öffnet das Projekt.</p></div></section>
<section class="all"><div class="wrap"><ul class="all__l">{cards}</ul></div></section></main>{foot(home)}'''
    return head('Arbeiten | Isik Designs', 'Alle Arbeiten von Isik Designs: Cover, Event-Design, Kampagnen, Marken, Websites und Logos.', ['case'], 'is-case') + body

def page_index():
    card = lambda k, t, d: f'<li><a href="{BASE}/{k}/"><img src="{BASE}/assets/vorschau-{k}.jpg" alt="" width="1440" height="900"><b>{t}</b><span>{d}</span></a></li>'
    return head('Isik Designs: drei Entwürfe', 'Drei Entwürfe für die neue Website von Isik Designs.', [], 'is-pick') + f'''<main class="pick"><div class="wrap">
<h1 class="pick__h">Neue Website: Entwürfe</h1><ul class="pick__l">{card("m", "Mix aus A, B und C", "Großes Foto wie C, Vollbild-Szenen wie A, Liste mit Bild an der Maus wie B.")}{card("a", "A wie Plutarch", "Jede Top-Referenz als Vollbild, Scrollen führt von Projekt zu Projekt.")}{card("b", "B wie Monologue", "Ruhige Liste aller Referenzen, das Titelbild folgt der Maus.")}{card("c", "C wie Baseform", "Großes Foto oben, darunter die Arbeiten im Raster.")}</ul>
<p class="pick__p"><a href="{BASE}/arbeiten/">Alle Arbeiten und Fallseiten</a></p></div></main></body></html>'''

def wr(path, s):
    p = f'{ROOT}/{path}'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(s)

if __name__ == '__main__':
    wr('a/index.html', page_a()); wr('m/index.html', page_m()); wr('b/index.html', page_b()); wr('c/index.html', page_c())
    wr('arbeiten/index.html', page_all())
    for i, c in enumerate(CASES):
        wr(f'arbeiten/{c["slug"]}/index.html', page_case(i, c))
    wr('index.html', page_index())
    wr('assets/css/pos.css', ''.join(f'.{k}{{object-position:{v}}}' for k, v in sorted(POS.items())))
    print('ok', len(CASES), 'Fallseiten')
