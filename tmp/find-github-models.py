from urllib.request import urlopen, Request
import json

api = "https://api.github.com/repos/nasa/NASA-3D-Resources/git/trees/master?recursive=1"
req = Request(api, headers={"User-Agent": "telescope-replay"})
tree = json.loads(urlopen(req, timeout=120).read())["tree"]
keys = ("curiosity", "maven", "orion", "apollo")
for item in tree:
    path = item["path"].lower()
    if item["type"] != "blob":
        continue
    if not any(k in path for k in keys):
        continue
    if path.endswith((".glb", ".gltf", ".stl", ".usdz", ".zip")):
        print(item["path"], item.get("size"))
