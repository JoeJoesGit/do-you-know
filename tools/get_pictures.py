"""Collect the pictures for William's game into the private pictures/ folder.

Posters come from Wikipedia, characters and film stills from the fan wikis.
Run it again after adding movies: it only downloads what is missing.

  python tools/get_pictures.py            find and download everything missing
  python tools/get_pictures.py --find     only look things up, download nothing
  python tools/get_pictures.py --again    forget earlier lookups and start over

pictures/ is git-ignored. This repository is public, so never commit it.
"""
import hashlib, json, re, sys, time, unicodedata, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'pictures'
CONFIG = json.loads((ROOT / 'tools/picture-sources.json').read_text('utf-8'))
HEADERS = {'User-Agent': 'movie-quiz-pictures/1.0', 'Accept': 'image/webp,image/jpeg,image/png,application/json'}
dead = set()


def norm(s):
    s = unicodedata.normalize('NFD', s).lower()
    return re.sub(r'[^a-z0-9]', '', s)


def bare(title):
    "A title without its (year) or (dub) note and with plain apostrophes."
    return re.sub(r'\s*\([^)]*\)$', '', title).replace('’', "'")


# ---- what the game needs -------------------------------------------------

def read_game():
    "{title: {'studio': ..., 'characters': [...]}} from movies.js and collection.js"
    games = {}
    studio = ''
    for line in (ROOT / 'movies.js').read_text('utf-8').splitlines():
        head = re.match(r"^(?:films\[)?'?(\w[\w ]*)\W*`$", line)
        if head:
            studio = head[1]
            continue
        if line.startswith('//') or line.count('|') < 2:
            continue
        name, _, roles, *facts = line.strip().split('|')
        cast = [pair.split(':')[0] for pair in roles.split('/') if pair]
        for fact in facts:
            quote = re.match(r'^"(.+?[.!?]) (.+)$', fact)
            if quote:
                cast += quote[2].split('/')
        games[name] = {'studio': studio, 'characters': list(dict.fromkeys(cast))}
    for line in (ROOT / 'collection.js').read_text('utf-8').splitlines():
        if not line.startswith(' ["'):
            continue
        row = json.loads(line.strip().rstrip(','))
        cast = [] if row[3] == 'Scenes' else [pair[0] for pair in row[4]]
        games[row[0]] = {'studio': row[1], 'characters': list(dict.fromkeys(cast))}
    # The hand-made picks name some characters that only appear inside questions.
    exact = {norm(t): t for t in games}
    for part in ('characters', 'stills', 'posters'):
        CONFIG[part] = {exact.get(norm(t), t): v for t, v in CONFIG[part].items()}
    for title, picks in CONFIG['characters'].items():
        if title in games:
            cast = games[title]['characters']
            cast += [c for c in picks if c not in cast and picks[c] != '-']
    return games


def wikis_for(title, studio):
    if studio.startswith('Pixar') or re.search('Toy Story|Cars Toons', title):
        return ['pixar', 'disney']
    found = [w for pattern, names in CONFIG['wikis'] if re.search(pattern, title) for w in names]
    if studio == 'Disney' or not found:
        found.append('disney')
    return list(dict.fromkeys(found))


# ---- web -----------------------------------------------------------------

def fetch(url, tries=3):
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == tries - 1:
                raise
            time.sleep(int(e.headers.get('Retry-After') or 30 * (attempt + 1)))
        except (urllib.error.URLError, TimeoutError):
            if attempt == tries - 1:
                raise
            time.sleep(3)


def api(site, **params):
    base = 'https://en.wikipedia.org/w/api.php' if site == 'wikipedia' else f'https://{site}.fandom.com/api.php'
    if site in dead:
        return {}
    params = {'action': 'query', 'format': 'json', 'formatversion': 2, **params}
    try:
        data = json.loads(fetch(base + '?' + urllib.parse.urlencode(params)))
    except Exception as e:
        # Some guesses in picture-sources.json are wikis that do not exist.
        print(f'  ! {site}: {type(e).__name__} {e}'[:160])
        if not isinstance(e, (urllib.error.URLError, TimeoutError)) or getattr(e, 'code', 0) in (403, 404, 410):
            dead.add(site)
        return {}
    time.sleep(.15)
    return data.get('query', {})


def pages(site, titles, content=True):
    "{asked title: page} following redirects"
    found = {}
    titles = list(dict.fromkeys(titles))
    for i in range(0, len(titles), 40):
        q = api(site, titles='|'.join(titles[i:i + 40]), redirects=1, pilicense='any',
                prop='pageimages|pageprops' + ('|revisions' if content else ''),
                piprop='original', pilimit=50, **({'rvprop': 'content', 'rvslots': 'main'} if content else {}))
        renamed = {r['from']: r['to'] for k in ('normalized', 'redirects') for r in q.get(k, [])}
        by_title = {p['title']: p for p in q.get('pages', []) if not p.get('missing')}
        for t in titles[i:i + 40]:
            end = t
            for _ in range(3):
                end = renamed.get(end, end)
            if end in by_title:
                found[t] = by_title[end]
    return found


def text_of(page):
    try:
        return page['revisions'][0]['slots']['main']['content']
    except (KeyError, IndexError):
        return ''


# ---- lookups -------------------------------------------------------------

def direct(picks):
    "{pick: address} for picks that name one picture: a web address, yt:video/frame or wiki:File:Name"
    found, by_wiki = {}, {}
    for pick in dict.fromkeys(picks):
        site, _, name = pick.partition(':')
        if pick.startswith(('http', 'yt:')):
            found[pick] = pick
        elif name.startswith('File:'):
            by_wiki.setdefault(site, []).append((pick, name))
    for site, wants in by_wiki.items():
        # Some are written without their ending, so ask for the likely ones too.
        ask = [(pick, name + end) for pick, name in wants for end in ('', '.jpg', '.png', '.jpeg', '.webp', '.JPG', '.jpg.webp', '.PNG')]
        for i in range(0, len(ask), 40):
            q = api(site, titles='|'.join(n for _, n in ask[i:i + 40]), prop='imageinfo', iiprop='url')
            renamed = {x['from']: x['to'] for x in q.get('normalized', [])}
            urls = {p['title']: p['imageinfo'][0]['url'] for p in q.get('pages', []) if p.get('imageinfo')}
            for pick, n in ask[i:i + 40]:
                if renamed.get(n, n) in urls:
                    found.setdefault(pick, urls[renamed.get(n, n)])
    for pick in picks:
        if (pick.startswith('yt:') or ':File:' in pick) and pick not in found:
            print('  ! no such picture:', pick)
    return found

def savable(url):
    path = url.lower().split('?')[0].split('/revision')[0]
    return bool(path) and not path.endswith(('.svg', '.gif', '.tif', '.tiff'))


def usable(page):
    src = page.get('original', {}).get('source', '')
    return savable(src) and 'disambiguation' not in page.get('pageprops', {})


def find_posters(games):
    wanted = {t: CONFIG['wikipedia'].get(t, t.replace('’', "'")) for t in games}
    found = pages('wikipedia', wanted.values(), content=False)
    posters, wide = {}, {}
    for t, pick in CONFIG['posters'].items():
        if t in games and pick.startswith('yt:'):
            posters[t] = {'url': pick, 'page': pick}
        elif t in games and pick != '-':
            site, name = pick.split(':', 1)
            for page in pages(site, [name], content=False).values():
                if usable(page):
                    posters[t] = {'url': page['original']['source'], 'page': pick}
    for t, w in wanted.items():
        if t not in CONFIG['posters'] and w in found and usable(found[w]):
            image = found[w]['original']
            hit = {'url': image['source'].split('?')[0], 'page': 'wikipedia:' + found[w]['title']}
            # Wide ones are title cards and logos: keep them only as a last resort.
            (posters if image['height'] > image['width'] else wide)[t] = hit
    for t in games:
        for w in wikis_for(t, games[t]['studio']) if t not in posters and t not in CONFIG['posters'] else []:
            name = bare(t)
            for page in pages(w, [name, name + ' (film)'], content=False).values():
                image = page.get('original', {})
                if usable(page) and image['height'] > image['width'] * 1.2:
                    posters.setdefault(t, {'url': image['source'], 'page': w + ':' + page['title']})
    return {**wide, **posters}


def names_for(character):
    base = re.sub(r'^(the|adult|young|grown-up) ', '', character, flags=re.I)
    base = re.sub(r' (as a|in the) .*$', '', base)
    return list(dict.fromkeys([character[0].upper() + character[1:], base[0].upper() + base[1:], 'The ' + base]))


def find_characters(games, known):
    # A match whose page never mentions the movie is usually somebody else.
    for key in [k for k, hit in known.items() if not hit.get('sure')]:
        del known[key]
    search_characters(games, known, wikis_for)
    search_characters(games, known, lambda title, studio: ['hero', 'villains'])
    return known


def search_characters(games, known, wikis_of):
    todo = {}
    for title, g in games.items():
        for c in g['characters']:
            pick = CONFIG['characters'].get(title, {}).get(c) or CONFIG['characters'].get('*', {}).get(c)
            if pick and pick[0] in '-=':
                known.pop(title + '|' + c, None)
            elif title + '|' + c not in known or (pick and known[title + '|' + c].get('page') != pick):
                todo[title, c] = pick
    by_wiki = {}
    exact = direct([p for p in todo.values() if p])
    for (title, c), pick in todo.items():
        if pick in exact:
            known[title + '|' + c] = {'url': exact[pick], 'page': pick, 'sure': True}
        if pick and (pick in exact or ':File:' in pick):
            continue
        for w in [pick.split(':', 1)[0]] if pick else wikis_of(title, games[title]['studio']):
            by_wiki.setdefault(w, []).append((title, c, pick))
    best = {}
    for w, wants in by_wiki.items():
        print(f'{w}: {len(wants)} characters', flush=True)
        ask = {}
        for title, c, pick in wants:
            t = bare(title)
            ask[title, c] = [pick.split(':', 1)[1]] if pick else [
                f'{n}{extra}' for n in names_for(c) for extra in ('', ' (character)', f' ({t})')]
        found = pages(w, [n for names in ask.values() for n in names])
        for title, c, pick in wants:
            options = [(found[n], n) for n in ask[title, c] if n in found and usable(found[n])]
            if not pick and not any(mentions(p, title) for p, _ in options) and w not in dead:
                q = api(w, list='search', srsearch=f'{names_for(c)[-2] if len(names_for(c)) > 1 else c} {bare(title)}', srlimit=6)
                word = norm(max(names_for(c)[0].split(), key=len))
                hits = [s['title'] for s in q.get('search', []) if word in norm(s['title']) and '/' not in s['title']]
                more = pages(w, hits) if hits else {}
                options += [(more[h], h) for h in hits if h in more and usable(more[h])]
            for rank, (p, _) in enumerate(options):
                body = text_of(p)
                sure = bool(pick) or mentions(p, title)
                score = 100 * sure + 30 * bool(re.search(r'\{\{[^}]*(voice|actor|species|gender|portray)', body, re.I | re.S)) - rank
                old = best.get((title, c))
                order = wikis_of(title, games[title]['studio'])
                score -= 8 * (order.index(w) if w in order else 0)
                if not old or score > old[0]:
                    best[title, c] = score, {'url': p['original']['source'], 'page': w + ':' + p['title'], 'sure': sure}
    for (title, c), (_, hit) in best.items():
        if hit['sure']:
            known[title + '|' + c] = hit


def mentions(page, title):
    name, body = bare(title), text_of(page).replace('’', "'")
    if len(norm(name)) < 9:
        # Up, Home and Bolt are everyday words, so look for the title as a link or in italics.
        return bool(re.search(r"(\[\[|\||'')" + re.escape(name) + r"\b", body))
    return norm(name) in norm(body)


SKIP = re.compile(r'poster|logo|title|cover|concept|dvd|blu.?ray|vhs|wallpaper|promo|banner|render|toy|plush|game|book|lego\d|park|ride|cast|premiere|credit|sketch|art|storyboard|behind|disneyland|merch|icon|trailer|card|menu|spot|icon|animatic|deleted', re.I)
FRAME = re.compile(r'screencaps|screenshot|screen.?cap|movie-\d|\d{3,5}\.(jpe?g|png|webp)', re.I)


def find_stills(games, known):
    wanted = {t: picks for t, picks in CONFIG['stills'].items()
              if t in games and [s['page'] for s in known.get(t, [])] != picks}
    exact = direct([p for picks in wanted.values() for p in picks])
    for t, picks in wanted.items():
        known[t] = [{'url': exact[p], 'page': p} for p in picks if p in exact]
    for title, g in games.items():
        if known.get(title):
            continue
        t = CONFIG['wikipedia'].get(title, title).replace('’', "'")
        names = list(dict.fromkeys([bare(title), t]))
        shots = []
        for w in wikis_for(title, g['studio']):
            if w in dead or shots:
                continue
            hits = api(w, list='search', srsearch=bare(title) + ' gallery', srlimit=20).get('search', [])
            extra = [h['title'] for h in hits if re.search('gallery|screenshot|images', h['title'], re.I) and norm(bare(title)) in norm(h['title'])]
            for name in [x + s for x in names for s in ('/Gallery', ' (film)/Gallery', '/Screenshots', ' (Gallery)', '')] + extra:
                q = api(w, titles=name, redirects=1, generator='images', gimlimit=500, prop='imageinfo', iiprop='url|size|mime')
                for f in q.get('pages', []):
                    info = (f.get('imageinfo') or [{}])[0]
                    x, y = info.get('width', 0), info.get('height', 1)
                    if x >= 900 and 1.6 < x / y < 2.5 and 'gif' not in info.get('mime', 'gif') and not SKIP.search(f['title'][5:]):
                        shots.append((not FRAME.search(f['title']), f['title'], info['url'], w + ':' + name))
                if len(shots) > 3:
                    break
        frames = [s for s in shots if not s[0]]
        shots = sorted(frames if len(frames) > 3 else shots)
        # Skip the opening logos and the ending, then spread the picks out.
        picks = [shots[int(len(shots) * p)] for p in (.2, .4, .6, .8)] if len(shots) > 4 else shots
        known[title] = [{'url': s[2], 'page': s[3], 'file': s[1]} for s in picks]
        print(f'stills {title}: {len(shots)}', flush=True)
    return known


# ---- files ---------------------------------------------------------------

def sized(url, width):
    if 'static.wikia.nocookie.net' not in url:
        return url
    base, _, tail = url.partition('/revision/latest')
    return f'{base}/revision/latest/scale-to-width-down/{width}' + ('?' + tail.split('?', 1)[1] if '?' in tail else '')


def frame(pick):
    "One of the four preview frames of a video, the widest there is"
    video, n = pick[3:].split('/')
    for size in ('maxresdefault', 'mqdefault') if n == '0' else ('maxres' + n, 'mq' + n):
        try:
            return fetch(f'https://i.ytimg.com/vi/{video}/{size}.jpg')
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
    raise ValueError('no such frame')


def kind(data):
    if data[:3] == b'\xff\xd8\xff':
        return 'jpg'
    if data[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'webp'


def fingerprint(file):
    return hashlib.sha256((OUT / file).read_bytes()).hexdigest()[:12]


def save(url, folder, width, files):
    "Download once and return the path inside pictures/"
    if url in files and (OUT / files[url]).exists():
        return files[url]
    try:
        data = frame(url) if url.startswith('yt:') else fetch(sized(url, width))
    except Exception as e:
        print(f'  ! {url}: {e}'[:200])
        return None
    ext = kind(data)
    if not ext:
        print('  ! not a picture:', url[:150])
        return None
    # Neutral numbered names, so a file name never gives an answer away.
    n = 1 + max([int(p.stem) for p in (OUT / folder).glob('*') if p.stem.isdigit()], default=0)
    (OUT / folder).mkdir(parents=True, exist_ok=True)
    name = f'{folder}/{n}.{ext}'
    (OUT / name).write_bytes(data)
    files[url] = name
    # Wikipedia asks for a slow pace. The wikis serve theirs from a large image host.
    time.sleep(3 if 'wikimedia' in url else .05)
    return name


def main():
    OUT.mkdir(exist_ok=True)
    memo = OUT / 'found.json'
    found = {'posters': {}, 'characters': {}, 'stills': {}, 'files': {}}
    if memo.exists():
        found.update(json.loads(memo.read_text('utf-8')))
    if '--again' in sys.argv:
        found.update(posters={}, characters={}, stills={})
    keep = lambda: memo.write_text(json.dumps(found, indent=1, ensure_ascii=False), 'utf-8')
    games = read_game()
    # Lookups from before the file type check, and pictures that never arrived.
    for t in [t for t, hit in found['posters'].items() if hit['url'] not in found['files']
              or CONFIG['posters'].get(t, hit['page']) != hit['page']]:
        del found['posters'][t]
    new = {t: g for t, g in games.items() if t not in found['posters']}
    if new:
        found['posters'].update(find_posters(new))
        keep()
    find_characters(games, found['characters'])
    keep()
    find_stills(games, found['stills'])
    keep()
    everyone = [(t, c) for t, g in games.items() for c in g['characters']]
    missing = [f'{t} | {c}' for t, c in everyone if f'{t}|{c}' not in found['characters']
               and not CONFIG['characters'].get(t, {}).get(c, '').startswith(('-', '='))]
    report = [f'{len(games)} titles, {len(found["posters"])} posters, {sum(bool(found["stills"].get(t)) for t in games)} with stills',
              f'{len(everyone)} characters, {len(missing)} missing', '',
              'NO POSTER', *[t for t in games if t not in found['posters']], '', 'NO STILLS',
              *[t for t in games if not found['stills'].get(t)], '', 'MISSING CHARACTERS', *missing, '', 'MATCHES',
              *[f'{t} | {c} | ' + found['characters'][f'{t}|{c}']['page'] for t, c in everyone if f'{t}|{c}' in found['characters']]]
    (OUT / 'report.txt').write_text('\n'.join(report), 'utf-8')
    print('\n'.join(report[:2]))
    if '--find' in sys.argv:
        return
    files = found['files']
    result = {'posters': {}, 'characters': {}, 'stills': {}}
    for i, (title, g) in enumerate(games.items()):
        if title in found['posters']:
            result['posters'][title] = save(found['posters'][title]['url'], 'posters', 500, files)
        cast = {c: save(found['characters'][f'{title}|{c}']['url'], 'characters', 420, files)
                for c in g['characters'] if f'{title}|{c}' in found['characters']}
        result['characters'][title] = {c: f for c, f in cast.items() if f}
        shots = [save(s['url'], 'stills', 800, files) for s in found['stills'].get(title, [])]
        result['stills'][title] = [s for s in dict.fromkeys(shots) if s and fingerprint(s) not in CONFIG['skipStills'].get(title, [])]
        if i % 10 == 9:
            print(f'{i + 1} of {len(games)} titles', flush=True)
            keep()
    keep()
    for title, picks in CONFIG['characters'].items():
        for c, pick in picks.items():
            if pick[0] == '=' and title in games:
                other, name = pick[1:].split('|')
                same = result['characters'].get(other, {}).get(name)
                if same:
                    result['characters'][title][c] = same
    use_own(games, result)
    # A show without a poster gets a scene, or its first character.
    for title in games:
        spare = result['stills'][title] + list(result['characters'][title].values())
        if not result['posters'].get(title) and spare:
            result['posters'][title] = spare[0]
    result['posters'] = {t: f for t, f in result['posters'].items() if f}
    (OUT / 'pictures.js').write_text('pictures=' + json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf-8')
    print('Done:', sum(1 for p in OUT.rglob('*') if p.suffix in ('.jpg', '.png', '.webp')), 'pictures')


def use_own(games, result):
    "pictures/mine/Shrek - Donkey.jpg or pictures/mine/Shrek 2.jpg beats anything found."
    for p in sorted((OUT / 'mine').glob('*')) if (OUT / 'mine').exists() else []:
        if p.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'):
            continue
        for title, g in games.items():
            if norm(p.stem) == norm(title):
                result['posters'][title] = 'mine/' + p.name
            for c in g['characters']:
                if norm(p.stem) == norm(title + c):
                    result['characters'].setdefault(title, {})[c] = 'mine/' + p.name


if __name__ == '__main__':
    main()
