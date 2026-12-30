"""Pack the whole current game into locked/game, encrypted for the website.

Needs:  pip install cryptography
Run it after changing any game file, then commit locked/game with the change.
Until then the website keeps playing the game that was packed last. The key is
the one in the private link, read from pictures/private-link.txt, or from
PRIVATE_LINK in a copy without the pictures folder.
"""
import base64, gzip, json, os, re, sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = Path(__file__).resolve().parent.parent
link = os.environ.get('PRIVATE_LINK') or (ROOT / 'pictures/private-link.txt').read_text('utf-8')
key = base64.urlsafe_b64decode(re.search(r'#pictures=([\w-]{43})', link)[1] + '=')
page = (ROOT / 'game.html').read_text('utf-8')
hidden = (ROOT / '_config.yml').read_text('utf-8')


def read(name):
    name = name.split('?')[0]
    if f'- {name}\n' not in hidden:
        sys.exit(f'Add {name} to _config.yml first, or the website will show it to everyone.')
    return (ROOT / name).read_text('utf-8')


game = {'styles': [read(f) for f in re.findall(r'<link rel="stylesheet" href="(.*?)"', page)], 'scripts': [], 'extras': {}}
for src, inline in re.findall(r'<script(?: src="(.*?)")?>(.*?)</script>', page, re.S):
    if src != 'pictures/pictures.js':
        game['scripts'].append(read(src) + '\n//# sourceURL=' + src.split('?')[0] if src else inline)
# Files the game loads later by name, always written like 'game-shows.js?v=1'.
for name in sorted(set(re.findall(r"'([\w-]+\.(?:js|css))\?v=\d+'", '\n'.join(game['scripts'])))):
    # The game skips a file that isn't there, so only mention it.
    if (ROOT / name).exists():
        game['extras'][name] = read(name)
    else:
        print('Not found, left out:', name)
packed = gzip.compress(json.dumps(game, ensure_ascii=False).encode())
nonce = os.urandom(12)
(ROOT / 'locked/game').write_bytes(nonce + AESGCM(key).encrypt(nonce, packed, None))
print(f'{len(game["scripts"])} scripts and {len(game["extras"])} extra files locked, {len(packed) / 1000:.0f} KB')
