import re
import urllib.request
from io import BytesIO
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    import subprocess, sys
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'pillow', '-q'])
    from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'planet-gallery'
OUT.mkdir(parents=True, exist_ok=True)

PAGES = [
    'https://science.nasa.gov/photojournal/pj-olympus-mons-4/',
    'https://science.nasa.gov/photojournal/olympus-mons/',
    'https://science.nasa.gov/photojournal/the-summit-of-olympus-mons/',
    'https://science.nasa.gov/photojournal/olympus-mons-summit-5/',
    'https://science.nasa.gov/resource/olympus-mons/',
]


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 SkyFrame/1.0'})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read()


def largest_jpeg(page_url: str) -> str:
    html = get(page_url).decode('utf-8', 'replace')
    links = re.findall(r'https://assets\.science\.nasa\.gov/[^"\'\s>]+\.jpe?g', html, re.I)
    links += re.findall(r'https://science\.nasa\.gov/wp-content/uploads/[^"\'\s>]+\.jpe?g', html, re.I)
    # Prefer full-size over thumbnails / dynamic crops.
    ranked = sorted(set(links), key=lambda url: (('thumb' in url.lower(), 'dynamicimage' in url.lower(), -len(url))))
    if not ranked:
        raise ValueError(f'no JPEG on {page_url}')
    return ranked[0]


def save(key: str, page_url: str) -> None:
    source = largest_jpeg(page_url)
    print('source', source, flush=True)
    image = Image.open(BytesIO(get(source))).convert('RGB')
    for suffix, size, quality in (('.webp', 1600, 86), ('-thumb.webp', 420, 81)):
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        path = OUT / f'{key}{suffix}'
        copy.save(path, 'WEBP', quality=quality)
        print('wrote', path, copy.size, flush=True)


def main() -> None:
    last_error = None
    for page in PAGES:
        try:
            print('try', page, flush=True)
            save('mars-olympus-mons', page)
            return
        except Exception as error:
            last_error = error
            print('FAIL', page, error, flush=True)
    raise SystemExit(f'all pages failed: {last_error}')


if __name__ == '__main__':
    main()
