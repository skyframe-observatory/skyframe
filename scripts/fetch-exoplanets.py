"""Download confirmed exoplanet systems from the NASA Exoplanet Archive.

Writes every confirmed system to src/scene/exoplanets.json for the sky overlay,
and the featured systems to src/scene/exoplanets-featured.json for search and
the Kepler page. Radius and mass values that the archive calculated from a
mass-radius relation are left out.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
SCENE = ROOT / "src" / "scene"
TAP = "https://exoplanetarchive.ipac.caltech.edu/TAP/sync"
COLUMNS = ("pl_name,hostname,ra,dec,sy_dist,disc_year,disc_facility,discoverymethod,"
           "pl_orbper,pl_rade,pl_rade_reflink,pl_bmasse,pl_bmasse_reflink,pl_bmassprov,"
           "pl_orbsmax,pl_eqt,st_teff,st_spectype,st_rad")

# Featured systems: archive host name -> (display name, note)
FEATURED = {
    "TRAPPIST-1": ("TRAPPIST-1", "Seven Earth-sized planets circle this small, cool red dwarf. Several of them orbit in the star’s habitable zone."),
    "Proxima Cen": ("Proxima Centauri", "The closest star to the Sun hosts Proxima Centauri b, a planet of roughly Earth’s mass in its habitable zone."),
    "Kepler-186": ("Kepler-186", "Kepler-186 f was the first Earth-sized planet found in the habitable zone of another star."),
    "Kepler-452": ("Kepler-452", "Kepler-452 b orbits a Sun-like star in its habitable zone, with a year close to Earth’s."),
    "Kepler-22": ("Kepler-22", "Kepler-22 b was the first planet Kepler confirmed in the habitable zone of a Sun-like star."),
    "Kepler-16": ("Kepler-16", "Kepler-16 b was the first confirmed planet found orbiting two stars at once."),
    "Kepler-11": ("Kepler-11", "Six tightly packed planets cross in front of this Sun-like star."),
    "Kepler-62": ("Kepler-62", "Kepler-62 e and Kepler-62 f orbit in the habitable zone of this orange dwarf."),
    "Kepler-10": ("Kepler-10", "Kepler-10 b was the first rocky planet confirmed by Kepler."),
    "Kepler-20": ("Kepler-20", "Kepler-20 e and Kepler-20 f were the first Earth-sized planets confirmed around a Sun-like star."),
    "Kepler-4": ("Kepler-4", "Kepler-4 b was one of the first planets announced from Kepler data."),
    "Kepler-5": ("Kepler-5", "Kepler-5 b is a hot Jupiter from Kepler’s first group of discoveries."),
    "Kepler-6": ("Kepler-6", "Kepler-6 b is a hot Jupiter from Kepler’s first group of discoveries."),
    "Kepler-7": ("Kepler-7", "Kepler-7 b is a puffed-up hot Jupiter. Kepler data was used to map clouds on its dayside."),
    "Kepler-8": ("Kepler-8", "Kepler-8 b is a hot Jupiter from Kepler’s first group of discoveries."),
    "Kepler-9": ("Kepler-9", "Kepler-9 was the first system found by Kepler with more than one transiting planet."),
    "Kepler-12": ("Kepler-12", "Kepler-12 b is a large, low-density hot Jupiter."),
    "Kepler-18": ("Kepler-18", "Three planets orbit close to this Sun-like star."),
    "Kepler-19": ("Kepler-19", "Changes in the timing of Kepler-19 b’s transits revealed a second planet."),
    "Kepler-30": ("Kepler-30", "Three planets orbit in line with the equator of their young star."),
    "Kepler-33": ("Kepler-33", "Five planets orbit close to this star."),
    "Kepler-34": ("Kepler-34", "Kepler-34 b is a gas giant that orbits a pair of stars."),
    "Kepler-36": ("Kepler-36", "A rocky planet and a gaseous planet orbit unusually close to each other."),
    "Kepler-37": ("Kepler-37", "Kepler-37 b is one of the smallest known exoplanets, smaller than Mercury."),
    "Kepler-42": ("Kepler-42", "Three planets smaller than Earth circle this red dwarf."),
    "Kepler-47": ("Kepler-47", "Several planets orbit a pair of stars in this system."),
    "Kepler-51": ("Kepler-51", "The planets here are extremely low in density and are often called super-puffs."),
    "Kepler-56": ("Kepler-56", "Two planets orbit at a tilt around this red giant star."),
    "Kepler-60": ("Kepler-60", "Three planets are locked in a chain of orbital resonances."),
    "Kepler-68": ("Kepler-68", "Small inner planets and larger outer planets share this system."),
    "Kepler-69": ("Kepler-69", "Kepler-69 c is a super-Earth near the inner edge of its star’s habitable zone."),
    "Kepler-78": ("Kepler-78", "Kepler-78 b is an Earth-sized rocky planet that completes an orbit in about 8.5 hours."),
    "Kepler-79": ("Kepler-79", "Four planets orbit in a near-resonant chain."),
    "Kepler-80": ("Kepler-80", "A chain of planets orbits in resonance. Machine learning helped find Kepler-80 g."),
    "Kepler-87": ("Kepler-87", "Kepler-87 c is a very low-density planet."),
    "KOI-351": ("Kepler-90", "Eight planets orbit this star, the same number as in our Solar System. The archive lists the star as KOI-351."),
    "Kepler-93": ("Kepler-93", "Kepler-93 b has one of the most precisely measured sizes of any exoplanet."),
    "Kepler-102": ("Kepler-102", "Five small planets orbit close to this orange dwarf."),
    "Kepler-107": ("Kepler-107", "Kepler-107 c is much denser than its neighbor, possibly after a giant impact."),
    "Kepler-138": ("Kepler-138", "Kepler-138 c and Kepler-138 d may be rich in water."),
    "Kepler-167": ("Kepler-167", "Kepler-167 e is a Jupiter-sized planet on a long orbit beyond three smaller planets."),
    "Kepler-223": ("Kepler-223", "Four planets are locked in a chain of orbital resonances."),
    "Kepler-289": ("Kepler-289", "Citizen scientists helped find planets in this system."),
    "Kepler-296": ("Kepler-296", "Five planets orbit one star of a binary pair."),
    "Kepler-385": ("Kepler-385", "A large family of planets orbits this Sun-like star."),
    "Kepler-411": ("Kepler-411", "Four planets orbit this active orange dwarf."),
    "Kepler-419": ("Kepler-419", "Kepler-419 b follows a highly stretched orbit."),
    "Kepler-421": ("Kepler-421", "Kepler-421 b is a cold planet near the snow line of its star."),
    "Kepler-432": ("Kepler-432", "Giant planets orbit this red giant star."),
    "Kepler-438": ("Kepler-438", "Kepler-438 b is a near-Earth-sized planet in the habitable zone of a red dwarf."),
    "Kepler-442": ("Kepler-442", "Kepler-442 b is a super-Earth in the habitable zone of an orange dwarf."),
    "Kepler-444": ("Kepler-444", "Five planets smaller than Earth orbit one of the oldest known planet-hosting stars."),
    "Kepler-445": ("Kepler-445", "Three planets orbit close to this small red dwarf."),
    "Kepler-1229": ("Kepler-1229", "Kepler-1229 b is a super-Earth in the habitable zone of a red dwarf."),
    "Kepler-1520": ("Kepler-1520", "Kepler-1520 b appears to be breaking apart and trailing dust."),
    "Kepler-1544": ("Kepler-1544", "Kepler-1544 b is a super-Earth in its star’s habitable zone."),
    "Kepler-1625": ("Kepler-1625", "Kepler-1625 b drew attention as a possible host of an exomoon, which remains unconfirmed."),
    "Kepler-1638": ("Kepler-1638", "Kepler-1638 b orbits in the habitable zone of a Sun-like star."),
    "Kepler-1647": ("Kepler-1647", "Kepler-1647 b is a Jupiter-sized planet orbiting two stars."),
    "Kepler-1649": ("Kepler-1649", "Kepler-1649 c is an Earth-sized planet in the habitable zone of a red dwarf."),
    "Kepler-1652": ("Kepler-1652", "Kepler-1652 b is a super-Earth in the habitable zone of a red dwarf."),
    "Kepler-1661": ("Kepler-1661", "Kepler-1661 b orbits a pair of stars."),
    "Kepler-1708": ("Kepler-1708", "Kepler-1708 b is a cold gas giant studied for a possible exomoon."),
    "K2-3": ("K2-3", "Three super-Earths orbit this nearby red dwarf, one of the first K2 discoveries."),
    "K2-18": ("K2-18", "K2-18 b is a sub-Neptune in the habitable zone of a red dwarf and a target for atmosphere studies."),
    "K2-22": ("K2-22", "K2-22 b appears to be disintegrating as it circles its star."),
    "K2-24": ("K2-24", "Two low-density planets orbit in a near resonance."),
    "K2-25": ("K2-25", "K2-25 b orbits a young star in the Hyades cluster."),
    "K2-32": ("K2-32", "Four planets orbit close to this orange dwarf."),
    "K2-33": ("K2-33", "K2-33 b is one of the youngest known exoplanets."),
    "K2-72": ("K2-72", "Four small planets orbit this red dwarf."),
    "K2-136": ("K2-136", "Three planets orbit a star in the Hyades cluster."),
    "K2-137": ("K2-137", "K2-137 b completes an orbit in about 4.3 hours."),
    "K2-138": ("K2-138", "Citizen scientists found this chain of planets in K2 data."),
    "K2-141": ("K2-141", "K2-141 b is a lava world that orbits in under 7 hours."),
    "K2-155": ("K2-155", "Three super-Earths orbit this red dwarf."),
    "K2-229": ("K2-229", "K2-229 b is an iron-rich planet similar to Mercury."),
    "K2-266": ("K2-266", "The innermost planet orbits at a steep tilt to the others."),
    "K2-288 B": ("K2-288 B", "Citizen scientists found K2-288 B b around the smaller star of a binary pair."),
    "51 Peg": ("51 Pegasi", "51 Pegasi b was the first exoplanet found around a Sun-like star."),
    "HD 209458": ("HD 209458", "HD 209458 b was the first exoplanet seen transiting its star."),
    "HD 189733": ("HD 189733", "HD 189733 b is a hot Jupiter whose atmosphere has been studied in detail."),
    "55 Cnc": ("55 Cancri", "Five planets orbit this star, including the lava world 55 Cancri e."),
    "WASP-39": ("WASP-39", "Webb detected carbon dioxide in the atmosphere of WASP-39 b."),
    "WASP-12": ("WASP-12", "WASP-12 b is a hot Jupiter whose orbit is slowly shrinking."),
    "KELT-9": ("KELT-9", "KELT-9 b is one of the hottest known exoplanets."),
    "GJ 1214": ("GJ 1214", "GJ 1214 b is a sub-Neptune wrapped in a thick, hazy atmosphere."),
    "LHS 1140": ("LHS 1140", "LHS 1140 b is a nearby super-Earth in its star’s habitable zone."),
    "TOI-700": ("TOI-700", "TOI-700 d was the first Earth-sized habitable-zone planet found by TESS."),
    "L 98-59": ("L 98-59", "A nearby red dwarf with several small planets."),
    "Ross 128": ("Ross 128", "Ross 128 b is a nearby temperate planet around a quiet red dwarf."),
    "Teegarden's Star": ("Teegarden’s Star", "Earth-mass planets orbit this nearby red dwarf."),
    "GJ 667 C": ("GJ 667 C", "Several planets orbit the smallest star of a triple system."),
    "HR 8799": ("HR 8799", "Four giant planets around this star have been photographed directly."),
    "bet Pic": ("Beta Pictoris", "Giant planets orbit inside a disk of dust around this young star."),
    "eps Eri": ("Epsilon Eridani", "A nearby young star with a Jupiter-like planet."),
    "PSR B1257+12": ("PSR B1257+12", "The first confirmed exoplanets were found around this pulsar."),
    "ups And": ("Upsilon Andromedae", "The first multi-planet system found around a Sun-like star."),
}


def number(value, digits=3):
    if value is None:
        return None
    return float(f"{value:.{digits}g}") if abs(value) < 1000 else round(value)


def measured(row, key):
    link = row.get(key + "_reflink") or ""
    return None if "CALCULATED_VALUE" in link else row.get(key)


def group(facilities):
    if "Kepler" in facilities:
        return "kepler"
    if "K2" in facilities:
        return "k2"
    if "Transiting Exoplanet Survey Satellite (TESS)" in facilities:
        return "tess"
    return "other"


def main():
    query = f"select {COLUMNS} from pscomppars where ra is not null and dec is not null"
    request = Request(TAP + "?" + urlencode({"query": query, "format": "json"}),
                      headers={"User-Agent": "SkyFrameObservatory/catalog-refresh"})
    with urlopen(request, timeout=300) as response:
        rows = json.load(response)

    hosts = {}
    for row in rows:
        hosts.setdefault(row["hostname"], []).append(row)

    systems = []
    for host, planets in sorted(hosts.items()):
        planets.sort(key=lambda row: (row["pl_orbper"] is None, row["pl_orbper"] or 0, row["pl_name"]))
        first = planets[0]
        pick = lambda key: next((row[key] for row in planets if row[key] is not None), None)
        system = {
            "id": host,
            "ra": round(first["ra"], 4),
            "dec": round(first["dec"], 4),
            "group": group({row["disc_facility"] for row in planets}),
        }
        distance = pick("sy_dist")
        if distance is not None:
            system["ly"] = number(distance * 3.26156, 4)
        spectral = pick("st_spectype")
        if spectral:
            system["star"] = spectral
        temperature = pick("st_teff")
        if temperature is not None:
            system["starK"] = round(temperature)
        radius = pick("st_rad")
        if radius is not None:
            system["starR"] = number(radius)
        entries = []
        for row in planets:
            planet = {"n": row["pl_name"]}
            for key, value in (
                ("y", row["disc_year"]),
                ("f", row["disc_facility"]),
                ("m", row["discoverymethod"]),
                ("p", number(row["pl_orbper"], 4)),
                ("r", number(measured(row, "pl_rade"))),
                ("e", number(measured(row, "pl_bmasse"))),
                ("a", number(row["pl_orbsmax"])),
                ("t", round(row["pl_eqt"]) if row["pl_eqt"] is not None else None),
            ):
                if value is not None:
                    planet[key] = value
            if "e" in planet and row.get("pl_bmassprov") in ("Msini", "Msin(i)/sin(i)"):
                planet["min"] = 1
            entries.append(planet)
        system["planets"] = entries
        systems.append(system)

    by_id = {system["id"]: system for system in systems}
    featured = []
    for host, (name, note) in FEATURED.items():
        if host not in by_id:
            raise SystemExit(f"{host} is not in the NASA Exoplanet Archive")
        featured.append({**by_id[host], "name": name, "note": note})

    retrieved = date.today().isoformat()
    (SCENE / "exoplanets.json").write_text(
        json.dumps({"retrieved": retrieved, "systems": systems}, separators=(",", ":"), ensure_ascii=False) + "\n",
        encoding="utf-8")
    (SCENE / "exoplanets-featured.json").write_text(
        json.dumps({"retrieved": retrieved, "systems": featured}, indent=1, ensure_ascii=False) + "\n",
        encoding="utf-8")
    print(f"{len(rows)} planets in {len(systems)} systems; {len(featured)} featured")


if __name__ == "__main__":
    main()
