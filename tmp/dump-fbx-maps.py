from pathlib import Path
import re

data = Path(__file__).resolve().parent.joinpath("solar-orbiter-scifleet", "solar_orbiter.fbx").read_bytes()
strings = [s.decode("ascii") for s in re.findall(rb"[\x20-\x7e]{4,}", data)]
print("png/jpg:")
for text in strings:
    if re.search(r"\.(png|jpg|jpeg|tga|tif)", text, re.I):
        print(" ", text)
print("materials:")
for text in strings:
    if "SG" in text or "lambert" in text.lower() or "blinn" in text.lower() or "phong" in text.lower():
        print(" ", text)
