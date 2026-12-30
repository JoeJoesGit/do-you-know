"""Encrypt pictures/ into locked/ so the public site can carry them privately.

Needs:  pip install cryptography
Give a folder to write somewhere other than locked/.
The key is made once and kept in pictures/private-link.txt, never in git.
"""
import base64, hashlib, hmac, json, os, re, sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = Path(__file__).resolve().parent.parent
PLAIN = ROOT / 'pictures'
LOCKED = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'locked'
LINK = PLAIN / 'private-link.txt'
SITE = 'https://joejoesgit.github.io/do-you-know/#pictures='

if not LINK.exists():
    LINK.write_text(SITE + base64.urlsafe_b64encode(os.urandom(32)).decode().rstrip('='), 'utf-8')
key = base64.urlsafe_b64decode(re.search(r'#pictures=([\w-]{43})', LINK.read_text('utf-8'))[1] + '=')
box = AESGCM(key)


def lock(data):
    nonce = os.urandom(12)
    return nonce + box.encrypt(nonce, data, None)


lists = json.loads((PLAIN / 'pictures.js').read_text('utf-8').split('=', 1)[1])
used = [*lists['posters'].values()]
used += [f for cast in lists['characters'].values() for f in cast.values()]
used += [f for shots in lists['stills'].values() for f in shots]
LOCKED.mkdir(exist_ok=True)
files, size = {}, 0
for f in dict.fromkeys(used):
    data = (PLAIN / f).read_bytes()
    # Keyed names depend on the content: unchanged pictures keep their file, and
    # nobody can tell which picture a name stands for.
    name = hmac.new(key, data, hashlib.sha256).hexdigest()[:24]
    if not (LOCKED / name).exists():
        (LOCKED / name).write_bytes(lock(data))
    size += len(data)
    ext = f.rsplit('.', 1)[1].lower()
    files[f] = [name, 'image/' + {'jpg': 'jpeg'}.get(ext, ext)]
keep = {name for name, _ in files.values()} | {'index', 'game'}
for old in LOCKED.iterdir():
    if old.name not in keep:
        old.unlink()
(LOCKED / 'index').write_bytes(lock(json.dumps({**lists, 'files': files}, ensure_ascii=False).encode()))
print(f'{len(files)} pictures locked, {size / 1e6:.0f} MB. Private link: {LINK}')
