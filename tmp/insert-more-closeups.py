import json
from pathlib import Path

CATALOG = Path("src/missions/planet-closeups.json")
catalog = json.loads(CATALOG.read_text(encoding="utf-8"))

PHOTOS = {
    "earth": [
        {
            "id": "earth-night-russia",
            "title": "Aurora, Moon, and Moscow at night",
            "mission": "International Space Station",
            "alt": "A thin green aurora and the Moon above Earth’s limb, with Moscow and other city lights below.",
            "caption": "An Expedition 39 astronaut photographed this night view on April 2, 2014. A thin green aurora crosses the horizon, the Moon sits just above it, and Moscow’s radial highways stand out among the city lights.",
            "credit": "NASA / ISS Crew Earth Observations / Earth Science and Remote Sensing Unit, Johnson Space Center",
            "source": "https://science.nasa.gov/earth/earth-observatory/night-colors-over-russia-83894/",
            "capture": {"date": "2014-04-02", "instrument": "Nikon D3S", "region": "Western Russia", "detail": "ISS039-E-9160"},
        },
        {
            "id": "earth-northwest-aurora",
            "title": "Aurora and moonrise over the Pacific Northwest",
            "mission": "International Space Station",
            "alt": "Nighttime city lights of Seattle, Vancouver, Calgary, and Edmonton, with a rising Moon and a green aurora on the horizon.",
            "caption": "An Expedition 72 astronaut photographed western North America on March 19, 2025. Portland, Seattle, Vancouver, Edmonton, and Calgary glow below a rising Moon, and a green aurora shines farther north.",
            "credit": "NASA / ISS Crew Earth Observations / Earth Science and Remote Sensing Unit, Johnson Space Center",
            "source": "https://science.nasa.gov/earth/earth-observatory/a-northwest-night-awash-in-light-154757/",
            "capture": {"date": "2025-03-19", "instrument": "Nikon Z9", "region": "Pacific Northwest", "detail": "ISS072-E-806482"},
        },
        {
            "id": "earth-colorful-aurora",
            "title": "October 2024 aurora over the Midwest and Canada",
            "mission": "NOAA-20",
            "alt": "A grayscale nighttime satellite view of the eastern United States and Canada, with bright auroral ribbons over the Upper Midwest and Quebec.",
            "caption": "VIIRS on NOAA-20 imaged this aurora on October 11, 2024, during a severe geomagnetic storm. The northern lights appear as bright ribbons over Minnesota, Wisconsin, Michigan, and several Canadian provinces.",
            "credit": "NASA Earth Observatory / Michala Garrison",
            "source": "https://science.nasa.gov/earth/earth-observatory/a-colorful-aurora-paints-the-night-sky-153463/",
            "capture": {"date": "2024-10-11", "instrument": "VIIRS day-night band", "region": "Upper Midwest and eastern Canada"},
        },
        {
            "id": "earth-southern-horizon",
            "title": "Aurora australis over the Indian Ocean",
            "mission": "International Space Station",
            "alt": "Green aurora along Earth’s horizon above cloud-covered ocean, with station solar arrays in the foreground and stars above.",
            "caption": "Astronaut Jack Fischer photographed the aurora australis on June 19, 2017, while the station passed over the Great Australian Bight and the cloud-covered Indian Ocean.",
            "credit": "NASA / ISS Crew Earth Observations / Earth Science and Remote Sensing Unit, Johnson Space Center",
            "source": "https://science.nasa.gov/earth/earth-observatory/lights-on-and-over-the-southern-horizon-90507/",
            "capture": {"date": "2017-06-19", "instrument": "Nikon D4", "region": "Indian Ocean south of Australia", "detail": "ISS052-E-4998"},
        },
        {
            "id": "earth-australian-bight",
            "title": "Southern lights near the Great Australian Bight",
            "mission": "International Space Station",
            "alt": "Green auroral curtains over clouds, with part of the space station in the foreground and a faint red glow near the horizon.",
            "caption": "An Expedition 52 astronaut photographed the aurora australis on August 19, 2017, as the station moved over the southern Indian Ocean toward the Great Australian Bight and Melbourne.",
            "credit": "NASA / ISS Crew Earth Observations / Earth Science and Remote Sensing Unit, Johnson Space Center",
            "source": "https://science.nasa.gov/earth/earth-observatory/southern-lights-near-the-great-australian-bight-91062/",
            "capture": {"date": "2017-08-19", "instrument": "Nikon D4", "region": "Southern Indian Ocean", "detail": "ISS052-E-63378"},
        },
        {
            "id": "earth-reunion-lava",
            "title": "Réunion lava flowing toward the sea",
            "mission": "Landsat 9",
            "alt": "A thermal map of Réunion Island with a bright orange lava flow running east from Piton de la Fournaise toward the coast.",
            "caption": "Landsat 9’s thermal infrared sensor imaged Piton de la Fournaise on March 28, 2026. The hot lava channel runs east toward the Indian Ocean after the February eruption.",
            "credit": "NASA Earth Observatory / Michala Garrison / USGS",
            "source": "https://science.nasa.gov/earth/earth-observatory/reunion-island-lava-reaches-the-sea/",
            "capture": {"date": "2026-03-28", "instrument": "TIRS", "region": "Piton de la Fournaise, Réunion"},
        },
        {
            "id": "earth-mayon",
            "title": "Mayon eruption on Luzon",
            "mission": "Landsat 8",
            "alt": "Mayon’s conical peak with a red lava overlay, surrounded by green slopes, clouds, and the nearby coast.",
            "caption": "Landsat 8 imaged Mayon on February 26, 2026, while lava and pyroclastic flows moved down the volcano. Infrared observations highlight the lava’s heat on the natural-color scene.",
            "credit": "NASA Earth Observatory / Michala Garrison / USGS",
            "source": "https://science.nasa.gov/earth/earth-observatory/eruption-at-mayon/",
            "capture": {"date": "2026-02-26", "instrument": "OLI", "region": "Mayon, Luzon, Philippines"},
        },
        {
            "id": "earth-kilauea",
            "title": "Kīlauea lava glowing in the summit crater",
            "mission": "Landsat 9",
            "alt": "A bright orange pool of lava inside Kīlauea’s summit crater, surrounded by dark lava fields and green forest.",
            "caption": "Landsat 9 imaged Kīlauea on March 10, 2026, after episode 43 of the eruption. Shortwave infrared data show heat from the still-glowing lava in Halema‘uma‘u Crater.",
            "credit": "NASA Earth Observatory / Michala Garrison / USGS",
            "source": "https://science.nasa.gov/earth/earth-observatory/restless-kilauea-launches-lava-and-ash/",
            "capture": {"date": "2026-03-10", "instrument": "OLI", "region": "Kīlauea, Hawai‘i"},
        },
        {
            "id": "earth-tyndall",
            "title": "Icebergs below Tyndall Glacier",
            "mission": "International Space Station",
            "alt": "Tyndall Glacier ending in a gray lake dotted with icebergs, with snowy ridges and clouds around it.",
            "caption": "An Expedition 74 astronaut photographed Tyndall Glacier in southern Chile on May 10, 2026. Ice that had calved from the glacier’s terminus floats on Lago Geikie.",
            "credit": "NASA / ISS Crew Earth Observations / Earth Science and Remote Sensing Unit, Johnson Space Center",
            "source": "https://science.nasa.gov/earth/earth-observatory/tyndalls-trail-of-bergs/",
            "capture": {"date": "2026-05-10", "instrument": "Nikon Z9", "region": "Tyndall Glacier, Chile", "detail": "ISS074-E-582898"},
        },
        {
            "id": "earth-chiricahua",
            "title": "Chiricahua National Park from Landsat",
            "mission": "Landsat 9",
            "alt": "A Landsat view of rugged southeastern Arizona terrain, with Chiricahua National Park outlined in yellow.",
            "caption": "Landsat 9 imaged Chiricahua on July 2, 2026. The former national monument, redesignated as a national park in October 2026, sits in an eroded volcanic landscape of canyons and rock spires.",
            "credit": "NASA Earth Observatory / Lauren Dauphin / USGS",
            "source": "https://science.nasa.gov/earth/earth-observatory/the-land-of-the-standing-up-rocks/",
            "capture": {"date": "2026-07-02", "instrument": "OLI-2", "region": "Chiricahua National Park, Arizona"},
        },
    ],
    "saturn": [
        {
            "id": "saturn-dynamic-auroras",
            "title": "Saturn’s south-pole aurora over three days",
            "mission": "Hubble",
            "alt": "Three Hubble views of Saturn from January 24, 26, and 28, 2004, each with a blue auroral glow near the south pole.",
            "caption": "Hubble observed Saturn’s southern aurora on January 24, 26, and 28, 2004. The ultraviolet glow appears blue here; the display brightened on January 28 as a solar-wind disturbance arrived.",
            "credit": "NASA, ESA, J. Clarke (Boston University), and Z. Levay (STScI)",
            "source": "https://science.nasa.gov/asset/hubble/saturns-dynamic-auroras/",
            "capture": {"date": "2004-01-28", "instrument": "STIS and ACS/HRC", "region": "South polar aurora"},
        },
    ],
}

for body, photos in PHOTOS.items():
    existing = {photo["id"] for photo in catalog[body]}
    for photo in reversed(photos):
        if photo["id"] in existing:
            print("skip", body, photo["id"])
            continue
        catalog[body].insert(0, photo)
        print("add", body, photo["id"])

CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
for body, photos in catalog.items():
    print(body, len(photos))
