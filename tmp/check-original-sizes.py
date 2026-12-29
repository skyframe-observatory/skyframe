from io import BytesIO
from urllib.request import Request, urlopen
from PIL import Image

URLS = [
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01391/PIA01391.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01360/PIA01360.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00050/PIA00050.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00046/PIA00046.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01594/PIA01594.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01544/PIA01544.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01282/PIA01282.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00400/PIA00400.jpg",
    "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia05/pia05981/PIA05981.jpg",
    "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia01/pia01391/PIA01391.jpg",
]


def download(url):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=40) as response:
        return response.read(), response.geturl(), response.headers.get("Content-Type")


for url in URLS:
    try:
        blob, final, ctype = download(url)
        with Image.open(BytesIO(blob)) as image:
            image.load()
            print(image.size, len(blob), ctype, final)
    except Exception as error:
        print("FAIL", url, error)
