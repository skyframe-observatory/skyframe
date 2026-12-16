import re
import urllib.request
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'planet-gallery'

PAGES = [
    'https://science.nasa.gov/photojournal/perspective-view-of-olympus-mons-and-surrounding-terrain/',
    'https://science.nasa.gov/photojournal/olympus-mons/',
    'https://science.nasa.gov/resource/olympus-mons/',
    'https://science.nasa.gov/photojournal/olympus-mons-3/',
    'https://science.nasa.gov/photojournal/viking-1-view-of-olympus-mons/',
]


def get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 SkyFrame/1.0'})
    with urllib.request.urlopen(req, timeout=90) as response:
        return response.read()


def jpegs(page_url: str) -> list[str]:
    html = get(page_url).decode('utf-8', 'replace')
    links = re.findall(r'https://assets\.science\.nasa\.gov/[^"\'\s>]+\.jpe?g', html, re.I)
    links += re.findall(r'https://science\.nasa\.gov/wp-content/uploads/[^"\'\s>]+\.jpe?g', html, re.I)
    return sorted(set(links), key=lambda url: (('thumb' in url.lower(), 'dynamicimage' in url.lower(), -len(url))))


def save(key: str, source: str) -> None:
    image = Image.open(BytesIO(get(source))).convert('RGB')
    for suffix, size, quality in (('.webp', 1800, 88), ('-thumb.webp', 420, 81)):
        copy = image.copy()
        copy.thumbnail((size, size), Image.Resampling.LANCZOS)
        path = OUT / f'{key}{suffix}'
        copy.save(path, 'WEBP', quality=quality)
        print('wrote', path.name, copy.size, flush=True)


def main() -> None:
    for page in PAGES:
        try:
            print('try', page, flush=True)
            links = jpegs(page)
            print('links', len(links), flush=True)
            for link in links[:6]:
                print(' ', link, flush=True)
            if not links:
                continue
            save('mars-olympus-mons', links[0])
            print('source', links[0], flush=True)
            return
        except Exception as error:
            print('FAIL', page, error, flush=True)
    raise SystemExit('no wide image found')


if __name__ == '__main__':
    main()
