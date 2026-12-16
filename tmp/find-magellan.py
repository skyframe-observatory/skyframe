from urllib.parse import urlencode
from urllib.request import urlopen
import json

# Magellan Venus orbiter; try common ids and major-body search style
for cmd in ["'Magellan spacecraft'", "'Magellan Orbiter'", "-12", "-199", "-24", "-236"]:
    params = dict(format="json", COMMAND=cmd, OBJ_DATA="'YES'", MAKE_EPHEM="'NO'")
    try:
        with urlopen("https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode(params), timeout=30) as r:
            t = json.load(r).get("result", "")[:300]
        print("---", cmd)
        print(t.replace("\n", " | ")[:280])
    except Exception as e:
        print("---", cmd, e)
