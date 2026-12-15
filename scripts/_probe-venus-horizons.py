"""Probe Horizons IDs and sample Magellan Venus-centered coverage."""
import json
from urllib.parse import urlencode
from urllib.request import urlopen

HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api"


def obj_data(command):
    params = dict(format="json", COMMAND=f"'{command}'", OBJ_DATA="'YES'", MAKE_EPHEM="'NO'")
    data = json.loads(urlopen(HORIZONS + "?" + urlencode(params), timeout=90).read().decode())
    return data.get("result", "")


def main():
    for command in (-23, -12, -248, -244, 299, "MAGELLAN", "PIONEER-VENUS"):
        try:
            text = obj_data(command)
            print("===", command, "===")
            print("\n".join(text.splitlines()[:18]))
            print(flush=True)
        except Exception as exc:
            print(command, type(exc).__name__, exc, flush=True)


if __name__ == "__main__":
    main()
