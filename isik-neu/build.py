#!/usr/bin/env python3
"""Drei Startseiten-Entwürfe für isikdesigns.de (Dezember 2026). Erzeugt index.html (Auswahl) und a/, b/, c/.
Keine Inline-Styles und keine Inline-Skripte, weil die Entwurfs-Domain eine strikte CSP hat."""
import os, html
HERE = os.path.dirname(os.path.abspath(__file__))
B = '/isik-neu'
V = '6'
e = html.escape

TEL, TEL_H, MAIL, WA = '0171 5316598', '+491715316598', 'info@isikdesigns.de', 'https://wa.me/491715316598'

WORK = [  # (Bild, Name, Was)
    ('prive', 'Privé Luxury Leasing', 'Marke und Website'),
    ('chickenhouse', 'Chickenhouse Karlsruhe', 'Website und Social Media'),
    ('klaz-web', 'KLAZ Barbershop', 'Marke und Website'),
    ('antega', 'antega Group', 'Anzeigen und Fahrzeugdesign'),
    ('vume', 'Maison Vumé', 'Markenaufbau'),
    ('trageprofi', 'Trageprofi', 'Website'),
    ('mhservice', 'mh Service', 'Brand Guidelines'),
    ('marvin', 'Marvin Outside', 'Mediakit und Management'),
]
SERVICES = [
    ('Branding', 'Name, Logo und ein Auftritt, der zu deinem Betrieb passt.', 'mhservice', 'pen'),
    ('Websites', 'Seiten, die gut aussehen und Anfragen bringen.', 'prive', 'screen'),
    ('Content und Video', 'Reels, Fotos und Imagefilme, bei dir vor Ort gedreht.', 'chicken-food', 'play'),
    ('Social Media', 'Planung, Produktion und Betreuung deiner Kanäle.', 'chickenhouse', 'chat'),
    ('Anzeigen', 'Kampagnen auf Meta und Google, die wir laufend betreuen.', 'antega-ad', 'horn'),
    ('Mitarbeitergewinnung', 'Stellenanzeigen dort, wo Fachkräfte abends sind.', 'antega', 'user'),
]
STATS = [('1000', '1.000', '+', 'Projekte umgesetzt', 'layers'), ('1200', '1.200', '+', 'Anfragen und Bewerbungen über unsere Kampagnen 2026', 'inbox'),
         (None, '2,2 Mio.', '', 'Einblendungen auf Instagram und Facebook', 'eye')]
REVIEWS = ['Herr Isik geht auf alle Wünsche ein und lässt immer wieder von seiner Arbeit faszinieren! Die beste Werbeagentur! Kann es zu 1000% weiterempfehlen!',
           'Seit über 2 Jahren lasse ich meine Grafiken für Events bei Isik Designs erstellen und bin immer rundum zufrieden! Tolle Arbeit und sehr freundliches Team!',
           'Always reliable, and even with last-minute and tight deadlines, he always finds solutions.']
NAMES = ['Privé Luxury Leasing', 'Chickenhouse', 'antega Group', 'The LGCY Series', 'KLAZ Barbershop', 'familum', 'Maison Vumé', 'Trageprofi', 'Kanzleipiloten', 'DönerFabriq', 'mh Service', 'Asylexpert']

def ic(d, cls='ic'): return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
I = {
 'pen': ic('M4 20l4-1L19 8l-3-3L5 16z M14 6l3 3'), 'screen': ic('M3 5h18v11H3z M8 20h8 M12 16v4'), 'play': ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M10 8.500v7l6-3.500z'),
 'chat': ic('M4 5h16v11H9l-5 4z'), 'horn': ic('M3 10v4h3l8 5V5l-8 5z M17 9a4 4 0 0 1 0 6'), 'user': ic('M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21a7 7 0 0 1 14 0 M16.500 11.500l2 2 3.500-4'),
 'layers': ic('M12 3l9 4.500-9 4.500-9-4.500z M3 12l9 4.500 9-4.500 M3 16.500 12 21l9-4.500'), 'inbox': ic('M4 13 6.500 5h11L20 13v6H4z M4 13h5a3 3 0 0 0 6 0h5'),
 'eye': ic('M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'),
 'phone': ic('M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'),
 'mail': ic('M3 6h18v12H3z M3 7l9 7 9-7'), 'wa': ic('M4 20l1.300-4A8 8 0 1 1 8.500 19z M9 9.500c0 3 2.500 5.500 5.500 5.500'), 'pin': ic('M12 21s7-6.200 7-11a7 7 0 0 0-14 0c0 4.800 7 11 7 11z M12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'),
 'arrow': ic('M4 12h15 M13 5.500 19.500 12 13 18.500'), 'check': ic('M5 12.500l4.500 4.500L19 7.500'), 'star': ic('M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z', 'ic ic--fill'),
 'shield': ic('M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z M8.500 12l2.500 2.500 4.500-5'), 'clock': ic('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2'),
}

def img(k, alt, sizes='(max-width: 800px) 90vw, 50vw', lazy=True, cls=''):
    p = f'{B}/assets/img/{k}'
    have = lambda s: os.path.exists(os.path.join(HERE, 'assets/img', f'{k}{s}.webp'))
    ss = ', '.join(x for x in ([f'{p}-w480.webp 480w'] if have('-w480') else []) + ([f'{p}-w960.webp 960w'] if have('-w960') else []) + [f'{p}.webp 1440w'])
    from PIL import Image
    w, h = Image.open(os.path.join(HERE, 'assets/img', k + '.webp')).size
    return f'<img{(" class=" + chr(34) + cls + chr(34)) if cls else ""} src="{p}.webp" srcset="{ss}" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}"{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""} decoding="async">'

def page(v, title, body, bodycls=''):
    return f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title><meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="{'#f4f2ec' if v == 'c' else '#000000'}">
<link rel="stylesheet" href="{B}/assets/base.css?v={V}"><link rel="stylesheet" href="{B}/{v}/style.css?v={V}"><script src="{B}/assets/head.js?v={V}"></script></head>
<body class="{bodycls}">
{body}
<nav class="pick" aria-label="Entwürfe"><a href="{B}/a/"{' aria-current="page"' if v == 'a' else ''}>A</a><a href="{B}/b/"{' aria-current="page"' if v == 'b' else ''}>B</a><a href="{B}/c/"{' aria-current="page"' if v == 'c' else ''}>C</a></nav>
<script src="{B}/assets/app.js?v={V}" defer></script></body></html>'''

def contact_links(cls='ct'):
    return (f'<ul class="{cls}"><li><a href="tel:{TEL_H}">{I["phone"]}<span>{TEL}</span></a></li><li><a href="{WA}" rel="noopener">{I["wa"]}<span>WhatsApp</span></a></li>'
            f'<li><a href="mailto:{MAIL}">{I["mail"]}<span>{MAIL}</span></a></li><li><span class="ct__a">{I["pin"]}<span>Karlstraße 3, 76437 Rastatt</span></span></li></ul>')

def stats(cls='st'):
    out = ''
    for cnt, shown, plus, lab, icn in STATS:
        num = f'<span data-count="{cnt}">{shown}</span>{plus}' if cnt else shown
        out += f'<li>{I[icn]}<b>{num}</b><span>{e(lab)}</span></li>'
    return f'<ul class="{cls}">{out}</ul>'

# ------------------------------------------------------------------ A: Schwarz
def a():
    cards = ''.join(f'<li class="wk__c"><figure>{img(k, n + ": " + w, "(max-width: 800px) 82vw, 46vw")}<figcaption><b>{e(n)}</b><span>{e(w)}</span></figcaption></figure></li>' for k, n, w in WORK)
    serv = ''.join(f'<li class="sv__r rv" data-img="{B}/assets/img/{k}{"-w960" if os.path.exists(os.path.join(HERE, "assets/img", k + "-w960.webp")) else ""}.webp">{I[icn]}<h3>{e(n)}</h3><p>{e(t)}</p></li>' for n, t, k, icn in SERVICES)
    names = ''.join(f'<span>{e(n)}</span>' for _ in range(2) for n in NAMES)
    body = f'''<header class="hd"><a class="hd__l" href="{B}/a/" aria-label="Isik Designs"><img src="{B}/assets/logo.svg" width="118" height="40" alt="Isik Designs"></a>
<nav class="hd__n"><a href="#arbeiten">Arbeiten</a><a href="#leistungen">Leistungen</a><a href="#kontakt">Kontakt</a></nav><a class="btn" href="#kontakt">Projekt anfragen</a></header>
<main>
<section class="hero"><div class="wrap"><h1><span class="ln"><span>Werbung, die</span></span><span class="ln"><span>Anfragen bringt.</span></span></h1>
<div class="hero__b"><p class="hero__t rv">Isik Designs ist die Werbeagentur aus Rastatt für Marke, Website, Content und Anzeigen. Ein Ansprechpartner, alles aus einer Hand.</p>{stats('st rv')}</div></div>
<div class="reel" data-grow><video muted loop playsinline preload="metadata" poster="{B}/assets/video/showreel-16x9.webp" data-src-wide="{B}/assets/video/showreel-16x9.mp4" data-src-tall="{B}/assets/video/showreel-9x16.mp4"></video></div></section>
<section class="wk" id="arbeiten" data-hscroll><div class="wk__s"><div class="wrap wk__h"><h2>Arbeiten</h2><p>Acht von über 1.000 Projekten.</p></div><ul class="wk__t">{cards}</ul></div></section>
<section class="sv" id="leistungen"><div class="wrap"><h2 class="rv">Leistungen</h2><ul class="sv__l">{serv}</ul></div><div class="sv__p" aria-hidden="true"><img src="{B}/assets/img/mhservice-w960.webp" alt="" width="960" height="600"></div></section>
<section class="nm" aria-label="Kunden"><div class="nm__t" aria-hidden="true">{names}</div><p class="sr">{", ".join(NAMES)}</p></section>
<section class="qt"><div class="wrap"><p class="qt__s" aria-label="5 von 5 Sternen">{I["star"] * 5}</p><blockquote class="rv"><p>„{e(REVIEWS[0])}“</p><cite>Google-Bewertung</cite></blockquote></div></section>
<section class="cta" id="kontakt"><div class="wrap"><h2><span class="ln"><span>Reden wir.</span></span></h2><p class="rv">Schreib uns kurz, worum es geht. Wir melden uns werktags innerhalb von 24 Stunden.</p>{contact_links()}</div></section>
</main>
<footer class="ft"><div class="wrap"><img src="{B}/assets/logo.svg" width="100" height="34" alt="Isik Designs"><p>Isik Designs, Karlstraße 3, 76437 Rastatt</p><p><a href="https://www.isikdesigns.de/impressum">Impressum</a><a href="https://www.isikdesigns.de/datenschutz">Datenschutz</a></p></div></footer>'''
    return page('a', 'Entwurf A: Schwarz | Isik Designs', body, 'va')

# ------------------------------------------------------------------ B: Verlauf
def b():
    car = ''.join(f'<li class="cr__c"><figure>{img(k, n + ": " + w, "(max-width: 800px) 70vw, 30vw")}<figcaption><b>{e(n)}</b><span>{e(w)}</span></figcaption></figure></li>' for _ in range(2) for k, n, w in WORK)
    tiles = ''.join(f'<li class="tl rv">{I[icn]}<h3>{e(n)}</h3><p>{e(t)}</p></li>' for n, t, k, icn in SERVICES)
    revs = ''.join(f'<li class="rw rv"><p class="rw__s" aria-label="5 von 5 Sternen">{I["star"] * 5}</p><p>„{e(r)}“</p><cite>Google-Bewertung</cite></li>' for r in REVIEWS)
    names = ''.join(f'<span>{e(n)}</span>' for _ in range(2) for n in NAMES)
    cta = f'<a class="btn" href="#kontakt"><span>Kostenlos anfragen</span><i>{I["arrow"]}</i></a>'
    q = f'''<div class="qc" data-quiz><p class="qc__bar"><i></i></p><p class="qc__who"><b>Berrah Isik</b><span>antwortet dir persönlich</span></p>
<div class="qc__s on" data-step><h2>Wobei können wir dir helfen?</h2><div class="qc__o"><button type="button" data-next>{I["inbox"]}<span>Mehr Anfragen</span></button><button type="button" data-next>{I["user"]}<span>Mitarbeiter finden</span></button><button type="button" data-next>{I["screen"]}<span>Neue Website</span></button><button type="button" data-next>{I["pen"]}<span>Marke und Logo</span></button></div></div>
<div class="qc__s" data-step><h2>Wie groß ist dein Betrieb?</h2><div class="qc__o"><button type="button" data-next><span>Nur ich</span></button><button type="button" data-next><span>2 bis 10 Leute</span></button><button type="button" data-next><span>11 bis 50 Leute</span></button><button type="button" data-next><span>Über 50 Leute</span></button></div></div>
<div class="qc__s" data-step><h2>Passt. Wie erreichen wir dich am besten?</h2><div class="qc__o qc__o--l"><a href="{WA}" rel="noopener">{I["wa"]}<span>Per WhatsApp schreiben</span></a><a href="tel:{TEL_H}">{I["phone"]}<span>{TEL} anrufen</span></a><a href="mailto:{MAIL}">{I["mail"]}<span>E-Mail senden</span></a></div></div>
<ul class="qc__t"><li>{I["shield"]}Unverbindlich</li><li>{I["clock"]}Dauert 30 Sekunden</li></ul></div>'''
    body = f'''<header class="hd"><a class="hd__l" href="{B}/b/" aria-label="Isik Designs"><img src="{B}/assets/logo.svg" width="112" height="38" alt="Isik Designs"></a>{cta}</header>
<main>
<section class="hero"><div class="wrap hero__g"><div><h1>Mehr Anfragen für deinen Betrieb. <em>Marke, Website und Anzeigen aus einer Hand.</em></h1>
<ul class="ck"><li>{I["check"]}Über 1.000 umgesetzte Projekte</li><li>{I["check"]}Ein fester Ansprechpartner</li><li>{I["check"]}Werbeagentur aus Rastatt, bundesweit tätig</li></ul>{cta}
<p class="hero__n">Unter anderem für Privé Luxury Leasing, Chickenhouse, antega Group und The LGCY Series</p></div>{q}</div>
<div class="cr" aria-label="Arbeiten"><ul class="cr__t">{car}</ul></div></section>
<section class="sec sec--c"><div class="wrap"><p class="lb rv"><i></i>Zahlen aus unserer Arbeit</p><h2 class="rv">Gestaltung ist bei uns <em>kein Selbstzweck.</em></h2><p class="lead rv">Jede Marke, jede Seite und jede Anzeige hat ein Ziel: dass sich Menschen bei dir melden.</p>{stats('st rv')}</div></section>
<section class="sec"><div class="wrap"><article class="cs rv"><div class="cs__i">{img('antega', 'Fahrzeugdesign für antega Group', '(max-width: 900px) 90vw, 44vw')}</div><div class="cs__t"><p class="cs__s" aria-hidden="true">{I["star"] * 5}</p>
<h3>Über 150 Bewerbungen für einen einzigen Meisterbetrieb.</h3><div class="cs__c"><div><b>Ausgangslage</b><p>antega suchte Monteure, Meister und Vertriebler in Karlsruhe und München.</p></div><div><b>Ergebnis</b><p>Sechs Stellenprofile als Anzeigen, Bewerbung in 60 Sekunden, jede Bewerbung landet direkt beim Team.</p></div></div>
<ul class="cs__n"><li><b><span data-count="150">150</span>+</b><span>Bewerbungen 2026</span></li><li><b data-count="6">6</b><span>Stellenprofile</span></li><li><b data-count="2">2</b><span>Standorte</span></li></ul><p class="cs__w">antega Group, Karlsruhe und München</p></div></article></div></section>
<section class="sec sec--c" id="leistungen"><div class="wrap"><p class="lb rv"><i></i>Leistungen</p><h2 class="rv">Alles, was dein Auftritt braucht. <em>Aus einer Hand.</em></h2><ul class="tls">{tiles}</ul><p class="mid rv">{cta}</p></div></section>
<section class="sec sec--c"><div class="wrap"><p class="lb rv"><i></i>Kundenstimmen</p><h2 class="rv">Das sagen <em>unsere Kunden.</em></h2></div><div class="nm" aria-hidden="true"><div class="nm__t">{names}</div></div><div class="wrap"><ul class="rws">{revs}</ul></div></section>
<section class="end" id="kontakt"><div class="wrap end__g"><div><p class="lb lb--d rv"><i></i>Antwort werktags innerhalb von 24 Stunden</p><h2 class="rv">Lass uns über <em>dein Projekt</em> sprechen.</h2><p class="rv">Schreib uns kurz, worum es geht. Das erste Gespräch kostet nichts.</p>
<ul class="ck ck--g"><li>{I["check"]}Unverbindlich</li><li>{I["check"]}Klarer Preis vor dem Start</li><li>{I["check"]}Persönlich statt Ticketsystem</li></ul></div><div class="gl rv"><h3>So erreichst du uns</h3>{contact_links()}</div></div></section>
</main>
<footer class="ft"><div class="wrap ft__g"><div><img src="{B}/assets/logo.svg" width="112" height="38" alt="Isik Designs"><p>Werbeagentur aus Rastatt für Marke, Website, Content und Anzeigen.</p><p class="ft__l"><a href="https://www.isikdesigns.de/impressum">Impressum</a><a href="https://www.isikdesigns.de/datenschutz">Datenschutz</a></p></div><p class="ft__m" aria-hidden="true">ID</p></div></footer>'''
    return page('b', 'Entwurf B: Verlauf | Isik Designs', body, 'vb')

# ------------------------------------------------------------------ C: Papier
def c():
    grid = ''.join(f'<li class="gr__c rv"><figure>{img(k, n + ": " + w, "(max-width: 800px) 92vw, 46vw")}<figcaption><b>{e(n)}</b><span>{e(w)}</span></figcaption></figure></li>' for k, n, w in WORK[:6])
    serv = ''.join(f'<li class="rv">{I[icn]}<div><h3>{e(n)}</h3><p>{e(t)}</p></div></li>' for n, t, k, icn in SERVICES)
    names = ''.join(f'<span>{e(n)}</span>' for _ in range(2) for n in NAMES)
    body = f'''<header class="hd"><a class="hd__l" href="{B}/c/" aria-label="Isik Designs"><img src="{B}/assets/logo.svg" width="112" height="38" alt="Isik Designs"></a>
<nav class="hd__n"><a href="#arbeiten">Arbeiten</a><a href="#leistungen">Leistungen</a><a href="#kontakt">Kontakt</a></nav></header>
<main>
<section class="hero"><div class="wrap"><h1><span class="ln"><span>Gestaltung, die</span></span><span class="ln"><span><em>Anfragen</em> bringt.</span></span></h1>
<div class="hero__b"><p class="hero__t rv">Isik Designs ist die Werbeagentur aus Rastatt für Marke, Website, Content und Anzeigen. Über 1.000 Projekte, ein Ansprechpartner.</p><a class="btn rv" href="#kontakt">Projekt anfragen{I["arrow"]}</a></div></div>
<div class="wrap"><div class="reel" data-grow><video muted loop playsinline preload="metadata" poster="{B}/assets/video/showreel-16x9.webp" data-src-wide="{B}/assets/video/showreel-16x9.mp4" data-src-tall="{B}/assets/video/showreel-9x16.mp4"></video></div></div></section>
<section class="gr" id="arbeiten"><div class="wrap"><div class="hdl"><h2 class="rv">Ausgewählte <em>Arbeiten</em></h2><p class="rv">Sechs von über 1.000 Projekten.</p></div><ul class="gr__l">{grid}</ul></div></section>
<section class="num"><div class="wrap">{stats('st')}</div></section>
<section class="sv" id="leistungen"><div class="wrap sv__g"><div class="hdl hdl--s"><h2 class="rv">Was wir <em>für dich</em> tun</h2><p class="rv">Vom ersten Logo bis zur laufenden Kampagne.</p></div><ul class="sv__l">{serv}</ul></div></section>
<section class="nm" aria-label="Kunden"><div class="nm__t" aria-hidden="true">{names}</div><p class="sr">{", ".join(NAMES)}</p></section>
<section class="qt"><div class="wrap"><p class="qt__s" aria-label="5 von 5 Sternen">{I["star"] * 5}</p><blockquote class="rv"><p>„{e(REVIEWS[1])}“</p><cite>Google-Bewertung</cite></blockquote></div></section>
<section class="cta" id="kontakt"><div class="wrap"><h2><span class="ln"><span>Schreib <em>uns.</em></span></span></h2><p class="rv">Wir melden uns werktags innerhalb von 24 Stunden.</p>{contact_links()}</div></section>
</main>
<footer class="ft"><div class="wrap"><p>Isik Designs, Karlstraße 3, 76437 Rastatt</p><p><a href="https://www.isikdesigns.de/impressum">Impressum</a><a href="https://www.isikdesigns.de/datenschutz">Datenschutz</a></p></div></footer>'''
    return page('c', 'Entwurf C: Papier | Isik Designs', body, 'vc')

def index():
    cards = ''.join(f'<li><a href="{B}/{k}/"><img src="{B}/assets/vorschau-{k}.jpg" width="1200" height="750" alt="Vorschau Entwurf {k.upper()}"><b>Entwurf {k.upper()}: {n}</b><span>{t}</span></a></li>'
                    for k, n, t in (('a', 'Schwarz', 'Dunkel, riesige Schrift, Arbeiten als Filmstreifen'), ('b', 'Verlauf', 'Von Schwarz über Blau ins Helle, mit Fragekarte'), ('c', 'Papier', 'Hell und ruhig, die Arbeiten tragen die Farbe')))
    return f'''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Drei Entwürfe für isikdesigns.de</title><meta name="robots" content="noindex, nofollow">
<link rel="stylesheet" href="{B}/assets/base.css?v={V}"><link rel="stylesheet" href="{B}/assets/index.css?v={V}"></head><body class="vi"><main class="wrap"><img src="{B}/assets/logo.svg" width="118" height="40" alt="Isik Designs"><h1>Drei Entwürfe für die neue Startseite</h1><ul class="ix">{cards}</ul></main></body></html>'''

if __name__ == '__main__':
    for d, f in (('a', a), ('b', b), ('c', c)):
        os.makedirs(os.path.join(HERE, d), exist_ok=True)
        t = f(); assert 'style="' not in t and '—' not in t and '–' not in t, d
        open(os.path.join(HERE, d, 'index.html'), 'w', encoding='utf-8').write(t)
    open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(index())
    print('ok')
