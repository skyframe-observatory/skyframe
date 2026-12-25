from io import BytesIO
from urllib.request import Request, urlopen

from PIL import Image

url = "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia26/pia26835/PIA26835.png?w=1024&h=213&fit=clip"
blob = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
image = Image.open(BytesIO(blob)).convert("RGB")
print(image.size, len(blob))
image.save("tmp/inspect/singing-canyon-source.jpg", quality=85)
