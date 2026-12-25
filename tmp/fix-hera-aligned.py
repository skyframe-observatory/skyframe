from io import BytesIO
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image
import numpy as np

url = "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl"
blob = urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
image = Image.open(BytesIO(blob))
print("mode", image.mode, "size", image.size)
arr = np.array(image)
print("dtype", arr.dtype, "min", arr.min(), "max", arr.max(), "p1", np.percentile(arr, 1), "p99", np.percentile(arr, 99))
scaled = np.clip(arr.astype(np.float32) / 257.0, 0, 255).astype(np.uint8)
print("scaled min", scaled.min(), "max", scaled.max())
out = Image.fromarray(scaled, mode="L").convert("RGB")
out.save("tmp/inspect/didymos-aligned-scaled.jpg", quality=85)
# Also try the social-share JPEG from the ESA media page.
share = "https://media.esa.int/global/public/common/misc/2026/12/403063/image-thumb__403063__social_share/b.6699d181.jpg"
share_blob = urlopen(Request(share, headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"}), timeout=60).read()
share_image = Image.open(BytesIO(share_blob))
print("share", share_image.size, share_image.mode, share_image.convert("L").getextrema(), len(share_blob))
share_image.convert("RGB").save("tmp/inspect/didymos-aligned-share.jpg", quality=85)
