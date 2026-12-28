#!/usr/bin/env python3
"""avis.py : ce que les gens disent vraiment d'une appli. Sources publiques d'Apple (App Store), sans compte ni clé.

  python3 avis.py cherche "arroser plantes" "plant watering" [--pays=fr,us]            applis trouvées, de la plus notée à la moins notée
  python3 avis.py fiche 123456 [--pays=fr] [--captures=<dossier neuf>]                  prix, version, texte de la fiche, captures officielles en grand et leur planche
  python3 avis.py versions 123456 [--pays=fr]                                           ce que chaque mise à jour a ajouté, depuis la première : la vraie liste des fonctions
  python3 avis.py lit <dossier> 123456 789012 [--pays=fr,us,gb] [--pages=10]            avis écrits, un fichier par appli
  python3 avis.py themes <dossier> [--themes=mes-themes.json]                           sujets : combien s'en plaignent, combien l'aiment
  python3 avis.py mots <dossier>                                                        mots propres aux mécontents et aux contents (pour trouver un sujet oublié)
  python3 avis.py extraits <dossier> "payer" [--note=1-3] [--combien=12]                les phrases elles-mêmes, autour du mot

Ni pseudo ni lien d'auteur n'est gardé. Apple ne donne que les 500 avis les plus récents et les 500 les plus utiles par pays : c'est un
échantillon d'avis écrits, pas toutes les notes. Le dire quand on cite un chiffre, avec la date de lecture."""
import concurrent.futures as cf, datetime, glob, html, json, math, os, re, signal, subprocess, sys, textwrap, time, urllib.parse
from collections import Counter

A = [a for a in sys.argv[1:] if not a.startswith('--')]
O = {a[2:].split('=')[0]: (a.split('=', 1)[1] if '=' in a else True) for a in sys.argv[1:] if a.startswith('--')}
PAYS = str(O.get('pays', 'fr,us')).split(',')


def prend(url, essais=5, binaire=False):
    """Apple répond parfois vide : on redemande, de moins en moins vite."""
    for k in range(essais):
        r = subprocess.run(['curl', '-sS', '-L', '-A', 'text-reader/1.0', '--max-time', '25', url], capture_output=True)
        if binaire and len(r.stdout) > 2000: return r.stdout
        if not binaire:
            try: return json.loads(r.stdout.decode('utf8', 'replace'))
            except ValueError: pass
        time.sleep(1.2 * (k + 1))
    return None


def cherche(mots):
    vus = {}
    for m in mots:
        for p in PAYS:
            d = prend('https://itunes.apple.com/search?' + urllib.parse.urlencode({'term': m, 'country': p, 'entity': 'software', 'limit': 25}))
            if d is None: print('pas de réponse :', m, p); continue
            for r in d['results']:
                n = r.get('userRatingCount') or 0
                if r['trackId'] not in vus or n > vus[r['trackId']][1]: vus[r['trackId']] = (r['trackName'], n, r.get('averageUserRating') or 0, r.get('formattedPrice', ''), (r.get('currentVersionReleaseDate') or '')[:10], p, r.get('primaryGenreName', ''))
            time.sleep(.5)
    print(f"{len(vus)} applis, le {datetime.date.today():%d/%m/%Y}. Regarder d'abord celles qui ont beaucoup de notes, une bonne moyenne et une version récente.")
    for i, (nom, n, moy, prix, date, p, genre) in sorted(vus.items(), key=lambda x: -x[1][1])[:30]: print(f'{i:>11}  {moy:4.2f}  {n:>8} notes ({p})  {date}  {prix:<9} {nom[:58]}  [{genre}]')


def fiche(i):
    d = prend(f'https://itunes.apple.com/lookup?id={i}&country={PAYS[0]}&entity=software')
    if not d or not d['results']: sys.exit('Aucune fiche pour ' + i + ' dans le pays ' + PAYS[0])
    r = d['results'][0]
    print(f"{r['trackName']}  —  {r.get('averageUserRating', 0):.2f} sur {r.get('userRatingCount', 0)} notes ({PAYS[0]}), {r.get('formattedPrice', '')}, version {r['version']} du {r['currentVersionReleaseDate'][:10]}, lu le {datetime.date.today():%d/%m/%Y}\n{r['trackViewUrl'].split('?')[0]}\n\n{r['description']}\n\nNouveautés : {r.get('releaseNotes', '')}")
    if 'captures' in O:
        D = O['captures']; os.makedirs(D, exist_ok=True); L = r['screenshotUrls'] or r.get('ipadScreenshotUrls', [])
        with cf.ThreadPoolExecutor(4) as x:
            for k, b in enumerate(x.map(lambda u: prend(re.sub(r'/[^/]+$', '/1290x2796bb.png', u), 4, True), L)):
                f = os.path.join(D, f'{i}-{k + 1:02d}.png'); print(f if b else 'pas reçue : capture ' + str(k + 1))
                if b: open(f, 'wb').write(b)
        try: planche(D)
        except ImportError: print('(Pillow absent : pas de planche)')


def versions(i):
    """L'historique complet est dans la page publique de l'App Store, en données lisibles ; la fiche (« lookup ») ne donne que la dernière version."""
    u = f'https://apps.apple.com/{PAYS[0]}/app/id{i}'; b = prend(u, 4, True)
    if not b: sys.exit('Page non reçue : ' + u)
    t = b.decode('utf8', 'replace'); m = re.search(r'<script[^>]*id="serialized-server-data"[^>]*>(.*?)</script>', t, re.S); vus = {}

    def suit(x):
        if isinstance(x, dict):
            v = re.sub(r'^\D+', '', str(x.get('primarySubtitle') or ''))
            if v and 'secondarySubtitle' in x: vus.setdefault((v, str(x['secondarySubtitle'])[4:15]), (x.get('text') or '').strip())
            for y in x.values(): suit(y)
        elif isinstance(x, list):
            for y in x: suit(y)
    if m: suit(json.loads(m.group(1)))
    if not vus: sys.exit("Pas d'historique dans la page : Apple a pu en changer la forme. La lire à la main : " + u)
    n = html.unescape((re.search(r'<title>(.*?)</title>', t, re.S) or [0, i])[1]).strip('\u200e \n').split(' - App')[0]
    print(f'{n} : {len(vus)} versions, lues le {datetime.date.today():%d/%m/%Y} ({u}). Chaque nouveauté est une fonction à chercher chez nous, une par une.\n')
    if len(vus) >= 25: print('La page en montre 25 au plus : les versions plus anciennes ne se voient pas ici.\n')
    dit = {}  # un même texte sert souvent à dix mises à jour (« quelques corrections ») : ne l'écrire qu'une fois
    for (v, d), x in vus.items(): dit.setdefault(x, []).append(f'{v} ({d})')
    for x, V in dit.items(): print((', '.join(V) if len(V) < 4 else f'{V[0]} et {len(V) - 1} autres') + '\n' + textwrap.indent(textwrap.fill(x or '(rien de dit : souvent la première version)', 160), '    '))
    if len(vus) > 5 and len(dit) <= 2: print('\nPresque toujours le même texte : cet historique ne dit rien des fonctions. Regarder plutôt les captures (fiche) et une vidéo.')


def planche(D):
    from PIL import Image
    I = [Image.open(f).convert('RGB') for f in sorted(glob.glob(os.path.join(D, '*-[0-9][0-9].png')))]; n = 4; W = 1440 // n; I = [i.resize((W, round(i.height * W / i.width))) for i in I]; h = max(i.height for i in I)
    o = Image.new('RGB', (n * (W + 6), -(-len(I) // n) * (h + 6)), '#777')
    for k, i in enumerate(I): o.paste(i, (k % n * (W + 6), k // n * (h + 6)))
    o.save(os.path.join(D, 'planche.png')); print('à regarder : ' + os.path.join(D, 'planche.png'))


def lit(dossier, ids):
    os.makedirs(dossier, exist_ok=True); n = int(O.get('pages', 10))

    def page(j):
        a, p, k, t = j; d = prend(f'https://itunes.apple.com/{p}/rss/customerreviews/page={k}/id={a}/sortby={t}/json', 3)
        if d is None: return None
        e = d.get('feed', {}).get('entry', []); e = [e] if isinstance(e, dict) else e
        return [{'id': x['id']['label'], 'note': int(x['im:rating']['label']), 'titre': x['title']['label'], 'texte': x['content']['label'], 'version': x.get('im:version', {}).get('label', ''), 'date': x.get('updated', {}).get('label', '')[:10], 'pays': p} for x in e if 'im:rating' in x]
    for a in ids:
        d = prend(f'https://itunes.apple.com/lookup?id={a}&country={PAYS[0]}&entity=software') or {'results': []}; nom = d['results'][0]['trackName'] if d['results'] else a
        J = [(a, p, k, t) for p in PAYS for k in range(1, n + 1) for t in ('mostrecent', 'mosthelpful')]; tout = {}; rates = 0
        with cf.ThreadPoolExecutor(4) as x:
            for r in x.map(page, J):
                if r is None: rates += 1; continue
                for v in r: tout[v['id']] = v
        L = sorted(tout.values(), key=lambda v: v['date'], reverse=True); f = os.path.join(dossier, a + '.json')
        json.dump({'id': a, 'nom': nom, 'lu': str(datetime.date.today()), 'pays': PAYS, 'avis': L}, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        c = Counter(v['note'] for v in L); print(f"{nom[:50]} : {len(L)} avis écrits, " + ', '.join(f'{k}★ {c[k]}' for k in (5, 4, 3, 2, 1)) + (f", du {L[-1]['date']} au {L[0]['date']}" if L else '') + (f' ; {rates} pages sans réponse' if rates else '') + f' → {f}')


# les sujets qui reviennent dans presque toutes les applis, en français et en anglais ; en ajouter avec --themes=fichier.json : {"sujet": "expression régulière"}
THEMES = {
    'payer': r'\bpay|payant|payer|abonn|subscri|premium|\bpro\b|\bprice|\bprix\b|€|\$\d|\bcost|\bcher\b|expensive|free trial|essai gratuit|paywall|\bmoney\b|\bargent\b',
    'gratuit': r'gratuit|\bfor free\b|\bfree\b(?! trial)',
    'publicités': r'\bpubs?\b|publicit|\bads?\b|advert',
    'simple, clair': r'\bsimpl|\beasy\b|facile|\bclair|\bclean\b|intuiti|straightforward|pratique|user.?friendly|ergonom',
    'compliqué, confus': r'confus|compliqu|complicated|hard to (use|figure|find|understand)|difficult to|comprends? (pas|rien)|unclear|not intuitive|pas intuitif|clutter|overwhelm',
    'par où commencer': r"where to (start|begin)|how to start|know what to do|what to do next|next step|par où commencer|quoi faire|don.?t know what",
    'guidage, étapes': r'step.by.step|walks? (you|me) through|guides? (you|me)|\bguid[ée]|étape|check ?list',
    'beau': r'\bbeau|\bbelle|\bjoli|beautiful|design|aesthetic|esthétique|\bpretty\b|\bcute\b|mignon',
    'personnalisable': r'custom|personnalis|\bmodif|\bedit\b|adapt|my own|mes propres',
    'rappels': r'notif|remind|rappel|alarm',
    'motivation': r'motiv|accountab|discipline|keeps me|m.aide|helps? me|on track',
    'perte de données': r'lost (all|my|every)|\bperdu|\breset|réinitialis|recommenc|start(ed)? over|efface|disappear|dispar',
    'compte obligatoire': r'(create|make|need|require|force).{0,20}account|(créer|obligat|sans).{0,20}compte|sign.?(in|up)|log.?in|connexion',
    'bugs': r'crash|\bbug|plante|glitch|freez|won.?t (open|load)|doesn.?t work|ne (marche|fonctionne)|not working|broken|\blag',
    'suivi, graphiques': r'graph|statist|\bchart|calendar|calendrier|progress|streak|\bsérie|\bsuivi|\btrack',
    'amis, partage': r'\bfriend|\bamie?s?\b|partner|together|ensemble|\bfamil|\bshare|partag',
    'aide, réponse': r'support|service client|customer service|répond|respond|réponse',
}


def charge(dossier):
    vus, L = set(), []
    for f in sorted(glob.glob(os.path.join(dossier, '*.json'))):
        d = json.load(open(f, encoding='utf8'))
        if isinstance(d, dict) and 'avis' in d:
            for v in d['avis']:
                if v['id'] not in vus: vus.add(v['id']); L.append({**v, 'appli': d['nom'], 'dit': (v['titre'] + '. ' + v['texte']).replace('\n', ' ')})
    if not L: sys.exit('Aucun avis dans ' + dossier + ' : commencer par « lit ».')
    return L


def sujets():
    t = dict(THEMES)
    if 'themes' in O: t.update(json.load(open(O['themes'], encoding='utf8')))
    return t


def themes(dossier):
    L = charge(dossier); bas = [v for v in L if v['note'] <= 3]; haut = [v for v in L if v['note'] > 3]
    print(f'{len(L)} avis écrits, {len(bas)} de 1 à 3 étoiles, {len(haut)} de 4 et 5, {len({v["appli"] for v in L})} applis\n{"sujet":<22}{"mécontents":>12}{"contents":>12}')
    R = [(n, sum(bool(re.search(r, v['dit'].lower())) for v in bas), sum(bool(re.search(r, v['dit'].lower())) for v in haut)) for n, r in sujets().items()]
    for n, b, h in sorted(R, key=lambda x: -x[1]): print(f'{n:<22}{b:>6} {100 * b / max(1, len(bas)):>3.0f} %{h:>6} {100 * h / max(1, len(haut)):>3.0f} %' + ('   ← on le leur reproche' if b >= 8 and b / max(1, len(bas)) > 1.6 * h / max(1, len(haut)) else '   ← on les aime pour ça' if h >= 8 and h / max(1, len(haut)) > 1.6 * b / max(1, len(bas)) else ''))
    print('\nUn mot trouvé ne dit pas si la personne est pour ou contre : lire les phrases (« extraits ») avant de conclure.')


def mots(dossier):
    L = charge(dossier); W = lambda v: set(re.findall(r"[a-zà-ÿœ]{4,}", v['dit'].lower())); b, h = Counter(), Counter(); nb = nh = 0
    for v in L:
        if v['note'] <= 3: b.update(W(v)); nb += 1
        else: h.update(W(v)); nh += 1
    s = {m: math.log(((b[m] + .5) / (nb + 1)) / ((h[m] + .5) / (nh + 1))) for m in set(b) | set(h) if b[m] + h[m] >= max(4, len(L) // 150)}
    for titre, R in (('mécontents', sorted(s, key=lambda m: -s[m])[:40]), ('contents', sorted(s, key=lambda m: s[m])[:40])): print('\n' + titre + ' : ' + ', '.join(f'{m} ({b[m]}/{h[m]})' for m in R))
    print('\n(avis de 1 à 3 étoiles / avis de 4 et 5 étoiles)')


def extraits(dossier, mot):
    t = sujets(); r = t.get(mot) or re.escape(mot.lower()); a, z = (int(x) for x in str(O.get('note', '1-5')).split('-')); n = int(O.get('combien', 12)); L = [v for v in charge(dossier) if a <= v['note'] <= z and re.search(r, v['dit'].lower())]
    print(f'{len(L)} avis, les {min(n, len(L))} plus récents :')
    for v in sorted(L, key=lambda v: v['date'], reverse=True)[:n]:
        m = re.search(r, v['dit'].lower()); i = max(0, m.start() - 160); print(textwrap.fill(f"{v['note']}★ {v['date']} {v['appli'][:22]} | {'…' if i else ''}{v['dit'][i:i + 420]}", 200, subsequent_indent='      '))


if __name__ == '__main__':
    if hasattr(signal, 'SIGPIPE'): signal.signal(signal.SIGPIPE, signal.SIG_DFL)  # « | head » coupe la sortie sans message d'erreur
    F = {'cherche': (lambda: cherche(A[1:]), 2), 'fiche': (lambda: fiche(A[1]), 2), 'versions': (lambda: versions(A[1]), 2), 'lit': (lambda: lit(A[1], A[2:]), 3), 'themes': (lambda: themes(A[1]), 2), 'mots': (lambda: mots(A[1]), 2), 'extraits': (lambda: extraits(A[1], A[2]), 3)}
    if not A or A[0] not in F or len(A) < F[A[0]][1]: print(__doc__); sys.exit(2)
    F[A[0]][0]()
