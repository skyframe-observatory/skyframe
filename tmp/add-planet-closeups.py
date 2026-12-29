"""Add reviewed NASA planet close-ups to the gallery shown on each planet page."""
from io import BytesIO
import json
from pathlib import Path
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "src/missions/planet-closeups.json"
ASSETS = ROOT / "public/planet-gallery"
Image.MAX_IMAGE_PIXELS = 200_000_000

PHOTOS = {
    "mercury": [
        {
            "id": "mercury-first-orbit",
            "title": "First image from Mercury orbit",
            "mission": "MESSENGER",
            "alt": "A monochrome orbital view of Mercury showing the rayed crater Debussy and terrain near the south pole.",
            "caption": "MESSENGER captured this view on March 29, 2011. It is the first image ever obtained from orbit around Mercury. The rayed crater Debussy sits near the top, and the lower part of the frame includes ground no spacecraft had photographed before.",
            "credit": "NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington (resized)",
            "source": "https://science.nasa.gov/photojournal/first-image-ever-obtained-from-mercury-orbit/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia14/pia14076/PIA14076.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2011-03-29", "instrument": "MDIS wide-angle camera", "region": "Debussy crater and southern terrain"},
        },
        {
            "id": "mercury-first-color-orbit",
            "title": "First color image from Mercury orbit",
            "mission": "MESSENGER",
            "alt": "A color orbital view of cratered Mercury terrain around Debussy.",
            "caption": "This color version of MESSENGER's first orbital terrain combines wide-angle frames taken through filters at 1000, 750, and 430 nanometers on March 29, 2011.",
            "credit": "NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington (resized)",
            "source": "https://science.nasa.gov/photojournal/first-color-image-of-mercury-from-orbit/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia14/pia14087/PIA14087.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2011-03-29", "instrument": "MDIS wide-angle camera", "region": "Debussy crater", "detail": "Color composite from 1000, 750, and 430 nm filters"},
        },
        {
            "id": "mercury-color-globe",
            "title": "Enhanced-color Mercury",
            "mission": "MESSENGER",
            "alt": "A color globe of Mercury with tan plains, dark blue crust, and bright crater rays. Caloris Basin sits upper right of center.",
            "caption": "MESSENGER built this globe from the color base map of its primary mission. The colors are enhanced to show differences in surface composition. Caloris Basin is the large tan circle upper right of center.",
            "credit": "NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington (resized)",
            "source": "https://science.nasa.gov/photojournal/colors-of-the-innermost-planet-view-1/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia16/pia16853/PIA16853.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "mercury-hollows",
            "title": "Hollows in a 30-kilometer crater",
            "mission": "MESSENGER",
            "alt": "Bright, irregular hollows on the floor and wall of a Mercury crater.",
            "caption": "MESSENGER's narrow-angle camera photographed these hollows on October 3, 2011. Hollows are shallow, often bright depressions that the mission found across Mercury.",
            "credit": "NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington (resized)",
            "source": "https://science.nasa.gov/photojournal/the-sleepy-hollows-of-mercury/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia15/pia15064/PIA15064.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2011-10-03", "instrument": "MDIS narrow-angle camera", "region": "Unnamed 30 km crater", "detail": "23 meters per pixel"},
        },
        {
            "id": "mercury-global-coverage",
            "title": "Mercury in monochrome and color",
            "mission": "MESSENGER",
            "alt": "Two globes of Mercury, one monochrome and one in enhanced color.",
            "caption": "These globes come from MESSENGER's surface-morphology and color base maps. The color view uses frames at 1000, 750, and 430 nanometers.",
            "credit": "NASA/Johns Hopkins University Applied Physics Laboratory/Carnegie Institution of Washington (resized)",
            "source": "https://science.nasa.gov/photojournal/global-coverage/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia16/pia16858/PIA16858.jpg?w=2000&h=2000&fit=clip",
        },
    ],
    "venus": [
        {
            "id": "venus-hubble-clouds",
            "title": "Venus cloud tops from Hubble",
            "mission": "Hubble",
            "alt": "A false-color ultraviolet disk of Venus with a sideways Y-shaped cloud pattern.",
            "caption": "Hubble took this ultraviolet view on January 24, 1995. False color brings out the sulfuric-acid clouds, including a sideways Y-shaped feature near the equator.",
            "credit": "L. Esposito (University of Colorado, Boulder), and NASA (resized)",
            "source": "https://science.nasa.gov/asset/hubble/venus-cloud-tops/",
            "image": "https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/1995/03/STScI-01EVTATRZ1PZZXBHW3HV3GHX4G.tif/jcr:content/renditions/500x800.jpg",
            "capture": {"date": "1995-01-24", "instrument": "Wide Field Planetary Camera 2", "region": "Cloud tops"},
        },
        {
            "id": "venus-magellan-globe",
            "title": "Magellan radar globe",
            "mission": "Magellan",
            "alt": "A radar globe of Venus centered at 180 degrees east longitude, with a latitude-longitude grid.",
            "caption": "This globe maps Magellan radar mosaics onto a simulated sphere centered at 180 degrees east. Gaps are filled with Pioneer Venus Orbiter data.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/venus-global-view-centered-at-180-degrees/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00478/PIA00478.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "venus-magellan-ovda",
            "title": "Ovda Regio on the Magellan globe",
            "mission": "Magellan",
            "alt": "A color-coded Magellan radar globe of Venus centered near Ovda Regio.",
            "caption": "Magellan radar mosaics are mapped onto a globe centered at 90 degrees east. The bright highland near the center is Ovda Regio. Simulated color follows hues from Venera 13 and 14 surface photos.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/venus-computer-simulated-global-view-centered-at-90-degrees-east-longitude/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00270/PIA00270.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "venus-lavinia",
            "title": "Craters in Lavinia Planitia",
            "mission": "Magellan",
            "alt": "A radar perspective of three impact craters on the plains of Venus.",
            "caption": "This Magellan perspective shows Howe, Danilova, and Aglaonice in northwestern Lavinia Planitia. Radar imagery and altimetry were combined to build the view.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/venus-3-d-perspective-view-of-lavinia-planitia/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00103/PIA00103.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "venus-hemispheres",
            "title": "Venus hemispheres in radar and elevation",
            "mission": "Magellan",
            "alt": "Two flower-petal maps of Venus colored by elevation.",
            "caption": "These hemisphere maps use Magellan radar mosaics, with gaps filled by Venera and Arecibo radar. Color shows elevation from Magellan, Venera, and Pioneer Venus measurements.",
            "credit": "NASA/JPL/USGS (resized)",
            "source": "https://science.nasa.gov/photojournal/venus-hemispherical-globes/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia03/pia03151/PIA03151.jpg?w=2000&h=2000&fit=clip",
        },
    ],
    "mars": [
        {
            "id": "mars-hubble-2024",
            "title": "Mars near opposition in 2024",
            "mission": "Hubble",
            "alt": "Two Hubble views of Mars showing polar ice, Tharsis volcanoes, Valles Marineris, and Syrtis Major.",
            "caption": "Hubble photographed Mars on December 28 to 30, 2024. The left view shows the Tharsis volcanoes and Valles Marineris. The right view shows Syrtis Major and the Hellas basin.",
            "credit": "NASA, ESA, STScI; Image Processing: Joseph DePasquale (STScI) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/mars-near-opposition-2024/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2025/04/STScI-01JQCDEBJ6WPM47PRYWREE0S57.tif?w=2000&h=2000&fit=clip",
            "capture": {"date": "2024-12-28", "instrument": "WFC3/UVIS", "region": "Global views near opposition"},
        },
        {
            "id": "mars-pathfinder-panorama",
            "title": "Pathfinder Gallery Panorama",
            "mission": "Mars Pathfinder",
            "alt": "A 360-degree color panorama of the Pathfinder landing site, with the lander, Sojourner, and Twin Peaks.",
            "caption": "The Imager for Mars Pathfinder assembled this 360-degree color panorama over sols 8, 9, and 10 in July 1997. Twin Peaks sit on the horizon, and Sojourner is beside the rock Yogi.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/improved-mpf-360-degree-color-panorama/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01466/PIA01466.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "mars-hubble-1997",
            "title": "Hubble views of a Mars rotation",
            "mission": "Hubble",
            "alt": "Three Hubble disks of Mars showing the north polar cap and changing surface markings.",
            "caption": "Hubble took these views on March 10, 1997, near opposition. The three frames cover about a full rotation and show the north polar cap, ice clouds, and dark surface markings.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/hubble-captures-a-full-rotation-of-mars/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01250/PIA01250.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "1997-03-10", "instrument": "Wide Field Planetary Camera 2", "region": "Full disk"},
        },
        {
            "id": "mars-curiosity-first-mosaic",
            "title": "Curiosity's first high-resolution color mosaic",
            "mission": "Curiosity",
            "alt": "A wide color mosaic of Gale Crater from Curiosity, with the crater wall, dusty ground, and Mount Sharp in the distance.",
            "caption": "Curiosity's Mastcam recorded this mosaic on August 8, 2012, from the Gale Crater landing site. The view includes the crater wall, nearby gravel, and the layered slopes of Mount Sharp.",
            "credit": "NASA/JPL-Caltech/MSSS (resized)",
            "source": "https://science.nasa.gov/photojournal/first-high-resolution-color-mosaic-of-curiositys-mastcam-images/",
            "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia16/pia16051/PIA16051.jpg",
            "capture": {"date": "2012-08-08", "instrument": "Mastcam", "region": "Gale Crater landing site"},
        },
        {
            "id": "mars-perseverance-first-color",
            "title": "Perseverance's first color image",
            "mission": "Perseverance",
            "alt": "A color Hazard Camera view of dusty Martian ground and rocks after landing.",
            "caption": "Perseverance's Hazard Cameras sent this first high-resolution color view after landing in Jezero Crater on February 18, 2021.",
            "credit": "NASA/JPL-Caltech (resized)",
            "source": "https://science.nasa.gov/photojournal/perseverances-first-full-color-look-at-mars/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia24/pia24430/PIA24430.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2021-02-18", "instrument": "Hazcam", "region": "Jezero Crater landing site"},
        },
        {
            "id": "mars-north-polar-cap",
            "title": "North polar ice texture",
            "mission": "Mars Global Surveyor",
            "alt": "A close orbital view of pitted, rough ice on Mars's north polar cap.",
            "caption": "Mars Global Surveyor photographed this typical north polar ice texture near 85.2 degrees north. The residual north cap is mainly water ice.",
            "credit": "NASA/JPL/Malin Space Science Systems (resized)",
            "source": "https://science.nasa.gov/photojournal/north-polar-cap/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia06/pia06858/PIA06858.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2004-09-07", "instrument": "Mars Orbiter Camera", "region": "North polar residual cap"},
        },
    ],
    "jupiter": [
        {
            "id": "jupiter-hubble-1999",
            "title": "Hubble's full-disk Jupiter in 1999",
            "mission": "Hubble",
            "alt": "A Hubble full-disk image of Jupiter with the Great Red Spot.",
            "caption": "Hubble took this full-disk view in June 1999. The Great Red Spot is the large storm in Jupiter's southern hemisphere.",
            "credit": "Amy Simon (Cornell U.), Reta Beebe (NMSU), Heidi Hammel (Space Science Institute, MIT) (resized)",
            "source": "https://science.nasa.gov/photojournal/hubble-views-ancient-storm-in-the-atmosphere-of-jupiter-full-disk/",
            "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia01/pia01594/PIA01594.tif",
            "capture": {"date": "1999-06", "instrument": "Wide Field and Planetary Camera 2", "region": "Full disk"},
        },
        {
            "id": "jupiter-juno-south",
            "title": "Jupiter's south pole from Juno",
            "mission": "Juno / JunoCam",
            "alt": "A Juno view of Jupiter's south polar region filled with oval storms.",
            "caption": "JunoCam took this view on August 27, 2016, about an hour after closest approach, from about 58,700 miles above the south polar region.",
            "credit": "NASA/JPL-Caltech/SwRI/MSSS (resized)",
            "source": "https://science.nasa.gov/photojournal/jupiter-down-under/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21032/PIA21032.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2016-08-27", "instrument": "JunoCam", "region": "South polar region"},
        },
        {
            "id": "jupiter-juno-south-close",
            "title": "Southern hemisphere close-up",
            "mission": "Juno / JunoCam",
            "alt": "A JunoCam view from Jupiter's banded southern mid-latitudes toward the chaotic polar region.",
            "caption": "JunoCam took this southern-hemisphere view on August 27, 2016, from about 23,600 miles above the cloud tops. Banded clouds give way to more chaotic storms toward the pole.",
            "credit": "NASA/JPL-Caltech/SwRI/MSSS (resized)",
            "source": "https://science.nasa.gov/photojournal/southern-hemisphere-close-up/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21035/PIA21035.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2016-08-27", "instrument": "JunoCam", "region": "Southern hemisphere"},
        },
        {
            "id": "jupiter-hubble-map",
            "title": "Hubble global map of Jupiter",
            "mission": "Hubble",
            "alt": "A Hubble color map of Jupiter shown on a globe and as a flat projection.",
            "caption": "Hubble's Wide Field Camera 3 produced this global color map of Jupiter, shown both on a globe and as a flat image.",
            "credit": "NASA/ESA/GSFC/UCBerkeley/JPL-Caltech/STScI (resized)",
            "source": "https://science.nasa.gov/photojournal/spinning-jupiter-and-global-map/",
            "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia19/pia19643/PIA19643.jpg",
        },
        {
            "id": "jupiter-opal-2024",
            "title": "Hubble Jupiter rotation in 2024",
            "mission": "Hubble",
            "alt": "Twelve Hubble views of Jupiter as the planet rotated, with the Great Red Spot and Io visible in some frames.",
            "caption": "Hubble took these 12 views on January 5 and 6, 2024, covering a full rotation. The Great Red Spot and the moon Io appear in several frames.",
            "credit": "NASA, ESA, Amy Simon (NASA-GSFC); Image Processing: Joseph DePasquale (STScI) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/jupiter-opal-2024/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2024/03/STScI-01HPMN8NPJPPBKCY8TC4646ZR0.tif?w=2000&h=2000&fit=clip",
            "capture": {"date": "2024-01-05", "instrument": "WFC3/UVIS", "region": "Full rotation"},
        },
    ],
    "saturn": [
        {
            "id": "saturn-jewel",
            "title": "Jewel of the Solar System",
            "mission": "Cassini",
            "alt": "A natural-color Cassini view of golden Saturn and its main rings, with the hexagon around the north pole.",
            "caption": "Cassini assembled this natural-color mosaic from 36 images taken on October 10, 2013. The north-pole hexagon and Saturn's main rings are visible.",
            "credit": "NASA/JPL-Caltech/SSI/Cornell (resized)",
            "source": "https://science.nasa.gov/photojournal/jewel-of-the-solar-system/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17474/PIA17474.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2013-10-10", "instrument": "Imaging Science Subsystem", "region": "Saturn and main rings"},
        },
        {
            "id": "saturn-greatest-portrait",
            "title": "Cassini's 2004 Saturn portrait",
            "mission": "Cassini",
            "alt": "A wide natural-color mosaic of Saturn and its rings from Cassini.",
            "caption": "Cassini built this natural-color mosaic from 126 images taken on October 6, 2004, from about 6.3 million kilometers. Ring shadows fall on the northern hemisphere.",
            "credit": "NASA/JPL/Space Science Institute (resized)",
            "source": "https://science.nasa.gov/photojournal/the-greatest-saturn-portrait-yet/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia06/pia06193/PIA06193.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2004-10-06", "instrument": "Imaging Science Subsystem", "region": "Saturn and rings"},
        },
        {
            "id": "saturn-voyager-moons",
            "title": "Saturn and four icy moons",
            "mission": "Voyager 2",
            "alt": "Voyager 2 view of Saturn, its rings, and four moons, with moon shadows on the clouds.",
            "caption": "This approximate natural-color Voyager 2 view shows Saturn, the rings, and the moons Tethys, Dione, Rhea, and Mimas. Shadows of Mimas and Tethys fall on the cloud tops.",
            "credit": "NASA/JPL/USGS (resized)",
            "source": "https://science.nasa.gov/photojournal/saturn-and-4-icy-moons-in-natural-color/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00400/PIA00400.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "saturn-hubble-2020",
            "title": "Hubble's 2020 Saturn portrait",
            "mission": "Hubble",
            "alt": "A Hubble view of Saturn with banded clouds, bright rings, and the moons Mimas and Enceladus.",
            "caption": "Hubble took this view on July 4, 2020, during summer in Saturn's northern hemisphere. The moons Mimas and Enceladus are visible beside the rings.",
            "credit": "NASA, ESA, A. Simon (Goddard Space Flight Center), M.H. Wong (University of California, Berkeley), and the OPAL Team (resized)",
            "source": "https://science.nasa.gov/asset/hubble/saturn-2020/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2020/07/STScI-01EVST7ET7S4STA7CTJTWF3PJF.tif?w=2000&h=2000&fit=clip",
            "capture": {"date": "2020-07-04", "instrument": "WFC3/UVIS", "region": "Saturn, rings, Mimas, and Enceladus"},
        },
        {
            "id": "saturn-opal-filters",
            "title": "Saturn in six Hubble filters",
            "mission": "Hubble",
            "alt": "Six color views of Saturn from different Hubble filter combinations.",
            "caption": "Hubble observed Saturn on August 22, 2024. Each panel maps a different filter combination, which brings out differences in cloud height and composition.",
            "credit": "NASA, ESA, Amy Simon (NASA-GSFC), Michael H. Wong (UC Berkeley); Image Processing: Joseph DePasquale (STScI) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/multiwavelength-opal-saturn/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2024/12/STScI-01JE3ZFSDT0VYANRFGJTJYE9ET.tif?w=2000&h=2000&fit=clip",
            "capture": {"date": "2024-08-22", "instrument": "WFC3/UVIS", "region": "Saturn and rings"},
        },
    ],
    "uranus": [
        {
            "id": "uranus-hubble-1994",
            "title": "Hubble sees Uranus's rings and clouds",
            "mission": "Hubble",
            "alt": "A Hubble image of Uranus with rings, bright clouds, and a haze cap over the south pole.",
            "caption": "Hubble took this view on August 14, 1994. It shows Uranus's rings, bright clouds, and a high haze above the south pole.",
            "credit": "NASA/JPL/STScI (resized)",
            "source": "https://science.nasa.gov/photojournal/hubble-observes-the-planet-uranus/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01282/PIA01282.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "1994-08-14", "instrument": "Wide Field Planetary Camera 2", "region": "Uranus, rings, and inner moons"},
        },
        {
            "id": "uranus-cassini",
            "title": "Uranus from Cassini",
            "mission": "Cassini",
            "alt": "A small pale-blue disk of Uranus above Saturn's rings.",
            "caption": "Cassini photographed Uranus on April 11, 2014, from Saturn. Uranus looks pale blue because methane absorbs red light. The planet was brightened in this release so it is easier to see.",
            "credit": "NASA/JPL-Caltech/Space Science Institute (resized)",
            "source": "https://science.nasa.gov/photojournal/blue-orb-on-the-horizon/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17178/PIA17178.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "2014-04-11", "instrument": "Narrow-angle camera", "region": "Uranus beyond Saturn's rings"},
        },
        {
            "id": "uranus-hubble-2014-2022",
            "title": "Uranus in 2014 and 2022",
            "mission": "Hubble",
            "alt": "Two Hubble views of Uranus, one from 2014 with storms and rings, and one from 2022 with a bright north polar cap.",
            "caption": "Hubble photographed Uranus on November 9, 2014, and November 10, 2022. The later view shows a brighter north polar cap as that pole tips toward the Sun.",
            "credit": "NASA, ESA, STScI, Amy Simon (NASA-GSFC), Michael Wong (UC Berkeley); Image Processing: Joseph DePasquale (STScI) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/uranus-nov-2014-and-nov-2022/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2023/03/STScI-01GV3GGDCZ8FXYAF6HP5FETRGA.tif?w=2000&h=2000&fit=clip",
        },
        {
            "id": "uranus-voyager-crescent",
            "title": "A crescent of Uranus",
            "mission": "Voyager 2",
            "alt": "A color Voyager 2 view of a crescent of Uranus.",
            "caption": "Voyager 2 took this color view of Uranus through three filters. The page describes it as a sliver of the planet.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/uranus/",
            "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia01/pia01391/PIA01391.tif",
        },
        {
            "id": "uranus-pole-rotation",
            "title": "Toward Uranus's pole of rotation",
            "mission": "Voyager 2",
            "alt": "Two Voyager 2 disks of Uranus, one true color and one false color, looking toward the pole of rotation.",
            "caption": "Voyager 2 took these views on January 10, 1986, from 18 million kilometers. The left image is true color. The right image uses false color to bring out polar haze.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/uranus-toward-the-planets-pole-of-rotation/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01360/PIA01360.jpg?w=2000&h=2000&fit=clip",
            "capture": {"date": "1986-01-10", "instrument": "Narrow-angle camera", "region": "Pole of rotation"},
        },
    ],
    "neptune": [
        {
            "id": "neptune-full-disk-1989",
            "title": "Neptune full disk from Voyager",
            "mission": "Voyager 2",
            "alt": "A Voyager 2 full-disk image of Neptune with a dark oval near the left edge.",
            "caption": "Voyager 2 photographed Neptune almost continuously on August 16 and 17, 1989. This frame shows the large dark oval at 22 degrees south and a second dark spot farther south.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/neptune-full-disk/",
            "image": "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia00/pia00046/PIA00046.tif",
            "capture": {"date": "1989-08-16", "instrument": "Narrow-angle camera", "region": "Full disk"},
        },
        {
            "id": "neptune-southern-hemisphere",
            "title": "Neptune's southern hemisphere",
            "mission": "Voyager 2",
            "alt": "A Voyager 2 view of Neptune's southern hemisphere with a large almond-shaped cloud.",
            "caption": "Voyager 2 took this view from 4.2 million kilometers. The almond-shaped cloud on the left had been tracked for several weeks.",
            "credit": "NASA/JPL (resized)",
            "source": "https://science.nasa.gov/photojournal/neptunes-southern-hemisphere/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00050/PIA00050.jpg?w=2000&h=2000&fit=clip",
        },
        {
            "id": "neptune-hubble-2020",
            "title": "Hubble's pair of dark spots",
            "mission": "Hubble",
            "alt": "A Hubble image of Neptune with a large dark storm and a smaller dark spot nearby.",
            "caption": "Hubble took this view on January 7, 2020. A large dark storm sits near the top of the disk, with a smaller dark spot nearby.",
            "credit": "NASA, ESA, STScI, M.H. Wong (University of California, Berkeley) and L.A. Sromovsky and P.M. Fry (University of Wisconsin-Madison) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/neptune-dark-spot/",
            "image": "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2020/12/STScI-01EVSSSN6T0YKZSDTPNHEXDEP2.tif?w=2000&h=2000&fit=clip",
            "capture": {"date": "2020-01-07", "instrument": "WFC3/UVIS", "region": "Neptune and dark storms"},
        },
        {
            "id": "neptune-hubble-2021",
            "title": "Hubble's 2021 Neptune portrait",
            "mission": "Hubble",
            "alt": "A Hubble disk of Neptune with a dark spot and a darkened northern hemisphere.",
            "caption": "Hubble took this view on September 7, 2021. The dark spot is still visible, and the northern hemisphere looks darker than the south.",
            "credit": "NASA, ESA, Amy Simon (NASA-GSFC), Michael Wong (UC Berkeley); Image Processing: Alyssa Pagan (STScI) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/neptune-4/",
            "image": "https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/2021/11/STScI-01FM5H5AMZMQ4AKED4GJB19FFP.tif",
            "capture": {"date": "2021-09-07", "instrument": "WFC3/UVIS", "region": "Full disk"},
        },
        {
            "id": "neptune-cloud-cover",
            "title": "Neptune cloud cover over three decades",
            "mission": "Hubble",
            "alt": "A sequence of Hubble images of Neptune showing changing cloud cover from 1994 to 2022.",
            "caption": "This Hubble sequence follows Neptune's clouds from 1994 to 2022. Cloud cover rises and falls with the Sun's 11-year activity cycle.",
            "credit": "NASA, ESA, Erandi Chavez (UC Berkeley), Imke de Pater (UC Berkeley) (resized)",
            "source": "https://science.nasa.gov/asset/hubble/neptune-cloud-cover-over-three-decades/",
            "image": "https://assets.science.nasa.gov/content/dam/science/missions/hubble/releases/2023/08/STScI-01H7DMA8FB4RGP8JA398W6SWW0.tif/jcr:content/renditions/Full%20Res%20(For%20Display).png",
        },
    ],
}


def download(url, limit=25 * 1024 * 1024):
    with urlopen(Request(url, headers={"User-Agent": "SkyFrameObservatory/catalog-review"}), timeout=90) as response:
        content = response.read(limit + 1)
        final = response.geturl()
    if len(content) > limit:
        raise ValueError(f"{url} is too large")
    return content, final


def page_image(source):
    html, _ = download(source)
    text = html.decode("utf-8", "replace")
    marker = 'property="og:image" content="'
    start = text.find(marker)
    if start < 0:
        marker = 'content="'
        # fallback: first assets.science.nasa.gov image
        import re
        match = re.search(r'https://assets\.science\.nasa\.gov/[^"\']+\.(?:jpg|jpeg|png|tif|tiff)', text, re.I)
        if not match:
            raise ValueError(f"no image on {source}")
        return match.group(0)
    start += len(marker)
    end = text.find('"', start)
    return text[start:end]


def save_preview(photo):
    urls = [photo["image"]]
    last_error = None
    for url in urls:
        try:
            blob, _ = download(url)
            image = Image.open(BytesIO(blob))
            image.load()
            if min(image.size) < 300:
                raise ValueError(f"{photo['id']} is too small: {image.size}")
            print(photo["id"], image.size, len(blob))
            for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
                preview = image.convert("RGB")
                preview.thumbnail((size, size), Image.Resampling.LANCZOS)
                preview.save(ASSETS / (photo["id"] + suffix), "WEBP", quality=quality)
            return
        except Exception as error:
            last_error = error
            print("retry", photo["id"], error)
    # Fall back to the official page image if a guessed asset path fails.
    fallback = page_image(photo["source"])
    if "assets.science.nasa.gov" in fallback and "w=" not in fallback:
        fallback += ("&" if "?" in fallback else "?") + "w=2000&h=2000&fit=clip"
    blob, _ = download(fallback)
    image = Image.open(BytesIO(blob))
    image.load()
    if min(image.size) < 300:
        raise ValueError(f"{photo['id']} fallback is too small: {image.size}") from last_error
    print(photo["id"], "fallback", image.size, len(blob), fallback)
    for suffix, size, quality in ((".webp", 1800, 86), ("-thumb.webp", 420, 81)):
        preview = image.convert("RGB")
        preview.thumbnail((size, size), Image.Resampling.LANCZOS)
        preview.save(ASSETS / (photo["id"] + suffix), "WEBP", quality=quality)


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    ids = {photo["id"] for entries in catalog.values() for photo in entries}
    added = []
    for body, photos in PHOTOS.items():
        for photo in photos:
            if photo["id"] in ids:
                print("skip existing", photo["id"])
                continue
            save_preview(photo)
            entry = {key: photo[key] for key in ("id", "title", "mission", "alt", "caption", "credit", "source") if key in photo}
            if "capture" in photo:
                entry["capture"] = photo["capture"]
            catalog[body].insert(0, entry)
            ids.add(photo["id"])
            added.append(photo["id"])
    if added:
        CATALOG.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Added", added)


if __name__ == "__main__":
    main()
