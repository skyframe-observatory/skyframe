from urllib.parse import urlencode
from urllib.request import urlopen
import json

for cmd in ["'Magellan'", "-80", "-78", "-248", "-77", "-55"]:
    params = dict(format="json", COMMAND=cmd, OBJ_DATA="'YES'", MAKE_EPHEM="'NO'")
    try:
        with urlopen("https://ssd.jpl.nasa.gov/api/horizons.api?" + urlencode(params), timeout=30) as r:
            t = json.load(r).get("result", "")[:500]
        print("---", cmd)
        print(t[:350].replace("\n", " | "))
    except Exception as e:
        print("---", cmd, e)
