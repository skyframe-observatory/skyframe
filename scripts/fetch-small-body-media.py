"""Download, shrink, and catalog the photos and videos on the Comets & Asteroids mission pages.

Every item is listed in MEDIA below with a hand-written caption and credit. Items come from two public archives:

* "commons": a file on Wikimedia Commons. These are NASA, ESA, JAXA, DLR and NOIRLab releases that are public domain or
  freely licensed. The script reads the license from Commons and keeps it with the item.
* "nasa": an item in the NASA Image and Video Library (images.nasa.gov), which is where NASA's JPL Photojournal (PIA)
  images live.
* "esa": an official ESA multimedia download. The key is the file URL, and the page URL is stored with the item.

Photos are shrunk to at most 1280 px wide JPEGs. Videos (and animated GIFs) become short H.264 MP4 clips at most 720 px
tall without sound. Files go to public/small-bodies/<mission>/ and the catalog to
src/missions/smallBodies/small-body-media.json. Existing files are kept, so a rerun only fetches what is new.

Big videos can skip the download: `video(..., remote=True)` stores only the source URL and the page streams it from NASA or
Wikimedia (smaller renditions via `quality=`). `link(...)` is for something that cannot be played in the page at all.

Run it by hand: python scripts/fetch-small-body-media.py [mission-id ...]
"""
import json
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "small-bodies"
CATALOG = ROOT / "src" / "missions" / "smallBodies" / "small-body-media.json"
UA = {"User-Agent": "SkyFrameObservatory/1.0 (media fetch script; https://github.com/)"}
MAX_WIDTH = 1280
MAX_SECONDS = 75


def photo(source, key, slug, title, caption, credit, license=None, page=None):
    item = dict(kind="photo", source=source, key=key, slug=slug, title=title, caption=caption, credit=credit, license=license)
    if page:
        item["page"] = page
    return item


def video(source, key, slug, title, caption, credit, license=None, seconds=None, start=0, quality="medium", remote=False):
    """`seconds` can be longer than MAX_SECONDS to keep a whole clip. `quality` picks the NASA library rendition to download.

    `remote=True` downloads nothing: the page plays the video straight from NASA's or Wikimedia's server (it streams, so only the
    part being watched is fetched). That keeps big videos out of the site, but the video disappears if the source moves it, and
    it does not play offline. For a NASA item `quality` picks the rendition (mobile, small, medium, large, or orig). It must be
    an MP4, WebM, or Ogg video, not an animated GIF.
    """
    return dict(kind="video", source=source, key=key, slug=slug, title=title, caption=caption, credit=credit, license=license,
                seconds=seconds, start=start, quality=quality, remote=remote)


def link(url, slug, title, caption, credit, license="Public domain (NASA)"):
    """A video that is too big to host here (over about 100 MB): the page links to it instead of playing it."""
    return dict(kind="link", url=url, slug=slug, title=title, caption=caption, credit=credit, license=license)


NASA = "NASA"
MEDIA = {
    "deep-space-1": [
        photo("nasa", "PIA03506", "borrelly-early", "An early close view of Comet Borrelly", "One of the first close images, taken as Deep Space 1 passed about 2,170 km from the nucleus on September 22, 2001. The nucleus is about 8 km long.", "NASA/JPL"),
        photo("nasa", "PIA03501", "borrelly-jets", "Jets and a crater on Comet Borrelly", "Jets of gas and dust rise from the dark, rough nucleus.", "NASA/JPL"),
        photo("nasa", "PIA03865", "borrelly-composite", "Comet Borrelly's nucleus, jets, and coma", "A composite of the nucleus with the jets and coma brought out.", "NASA/JPL"),
    ],
    "stardust": [
        photo("commons", "Comet_Wild2.jpg", "wild2", "Comet Wild 2 up close", "Stardust's navigation camera photographed the nucleus of Comet Wild 2 on January 2, 2004 from about 240 km. Its surface is pitted with steep-walled craters.", "NASA/JPL"),
        photo("commons", "Stardust_Dust_Collector_with_aerogel.jpg", "collector", "Stardust's aerogel collector", "The collector tray trapped comet dust in aerogel, a foam that is mostly air.", "NASA/JPL-Caltech"),
        photo("commons", "Stardust_Capsule_on_Ground.jpg", "capsule", "The Stardust capsule on the ground", "The sample return capsule landed in Utah on January 15, 2006, carrying the first comet dust brought back to Earth.", "NASA/JPL"),
        photo("commons", "DeepImpactTempelCrater.jpg", "tempel1-crater", "Tempel 1 before and after Deep Impact", "Stardust revisited Comet Tempel 1 in 2011 and photographed the crater the Deep Impact probe made in 2005.", "NASA/JPL-Caltech/Cornell/UMD"),
    ],
    "deep-impact": [
        photo("commons", "PIA02142_Tempel_1_bottom_sharped.jpg", "tempel1", "The nucleus of Comet Tempel 1", "The flyby spacecraft imaged Tempel 1 as its impactor struck on July 4, 2005. The nucleus is about 7.6 km long.", "NASA/JPL-Caltech/UMD"),
        photo("commons", "Deep_Impact_HRI_-_PIA02137.png", "impact", "The impact flash on Tempel 1", "The impactor hit at about 10.3 km/s and threw a large plume of fine dust.", "NASA/JPL-Caltech/UMD"),
        photo("commons", "DeepImpactTempelCrater.jpg", "crater", "The crater Deep Impact made", "Before and after views of Tempel 1: the 2011 Stardust image shows the crater at lower right.", "NASA/JPL-Caltech/Cornell/UMD"),
        photo("commons", "Hartley2_by_Deep_Impact_closeup500747main_-full_full.jpg", "hartley2", "Comet Hartley 2", "On its extended mission, called EPOXI, the spacecraft flew past Comet 103P/Hartley 2 on November 4, 2010 and saw jets of dust and carbon dioxide.", "NASA/JPL-Caltech/UMD"),
        video("commons", "PIA13602-16epoxi.gif", "hartley2-flyby", "Flyby of Comet Hartley 2", "Images from the November 4, 2010 flyby.", "NASA/JPL-Caltech/UMD"),
    ],
    "rosetta": [
        photo("commons", "Comet_67P_on_14_September_2014_NavCam_mosaic.jpg", "navcam-sep-2014", "Comet 67P in September 2014", "A mosaic of four navigation camera images from about 30 km, soon after Rosetta arrived.", "ESA/Rosetta/NavCam"),
        photo("commons", "ESA_Rosetta_NAVCAM_Agilkia_landing_site_on_comet_67P_20141106_mosaic.jpg", "agilkia", "Agilkia, Philae's planned landing site", "Site J, on the smaller lobe, was chosen for Philae.", "ESA/Rosetta/NavCam"),
        photo("nasa", "PIA18876", "philae-first", "Philae's first view from the surface", "Taken by the lander's CIVA camera on November 12, 2014, after touchdown. One of its three feet is at left.", "ESA/Rosetta/Philae/CIVA"),
        photo("nasa", "PIA18879", "philae-panorama", "The first panorama from a comet", "A mosaic from Philae's CIVA cameras shows the cliffs and rubble around its final resting place.", "ESA/Rosetta/Philae/CIVA"),
        photo("commons", "ROSETTA_Philae_pre-_and_post_landing_image_by_OSIRIS-NAC.png", "philae-found", "Philae found at last", "Rosetta spotted the lander wedged in a shadowed crevice on September 2, 2016, less than a month before the mission ended.", "ESA/Rosetta/MPS for OSIRIS Team"),
        photo("commons", "Crescent_Comet_67P.jpg", "jets", "Comet 67P with a tail of gas and dust", "Seen from 162 km in April 2015, as the comet grew more active on the way to its closest approach to the Sun.", "ESA/Rosetta/MPS for OSIRIS Team"),
        photo("commons", "Rosetta_triumphs_at_asteroid_Lutetia.jpg", "lutetia", "Asteroid Lutetia", "On July 10, 2010, Rosetta passed 3,168 km from Lutetia, about 100 km wide.", "ESA 2010 MPS for OSIRIS Team"),
        video("commons", "Philae_descends_to_the_comet_(16377068256).gif", "philae-descent", "Philae drifting to the comet", "Rosetta's OSIRIS camera followed the lander as it dropped to the comet.", "ESA/Rosetta/MPS for OSIRIS Team"),
        video("commons", "Philae_s_first_touchdown_seen_by_Rosetta_s_NavCam.gif", "philae-touchdown", "Philae's first touchdown", "Rosetta's navigation camera saw the dust Philae kicked up at its first touchdown at Agilkia.", "ESA/Rosetta/NavCam"),
    ],
    "galileo": [
        photo("commons", "951_Gaspra.jpg", "gaspra", "Asteroid Gaspra", "On October 29, 1991, Galileo made the first close flyby of an asteroid, passing about 1,600 km from Gaspra.", "NASA/JPL"),
        photo("commons", "243_Ida_large.jpg", "ida", "Asteroid Ida", "A mosaic from August 28, 1993, 3.5 minutes before Galileo's closest approach.", "NASA/JPL"),
        photo("nasa", "PIA00333", "ida-dactyl", "Ida and its moon Dactyl", "Galileo found the first moon of an asteroid. Dactyl is about 1.4 km across.", "NASA/JPL"),
    ],
    "near-shoemaker": [
        photo("nasa", "PIA02477", "mathilde", "Asteroid Mathilde", "On June 27, 1997 NEAR flew 1,212 km past Mathilde, a very dark C-type asteroid about 50 km wide.", "NASA/JHUAPL"),
        photo("nasa", "PIA02470", "eros-color", "Eros in color", "NEAR orbited Eros for a year starting in February 2000.", "NASA/JHUAPL"),
        photo("nasa", "PIA02923", "eros-mosaic", "A mosaic of Eros", "Mosaic of Eros's northern hemisphere.", "NASA/JHUAPL"),
        photo("nasa", "PIA03138", "closing-in", "Closing in on Eros", "Images from the controlled descent on February 12, 2001.", "NASA/JHUAPL"),
        photo("nasa", "PIA03148", "last-image", "The last image from the surface approach", "NEAR's final transmitted image, taken from about 120 m above Eros. The frame is only 6 m across.", "NASA/JHUAPL"),
    ],
    "hayabusa": [
        photo("commons", "Hayabusa_Re-Entery.jpg", "reentry", "Hayabusa's capsule re-enters", "The sample capsule and the spacecraft burned through the sky over Woomera, Australia on June 13, 2010.", "NASA"),
        photo("commons", "Asteroid_(25143)_Itokawa_seen_in_close-up_(eso1405c).jpg", "itokawa", "Asteroid Itokawa", "Itokawa is a rubble pile about 535 m long. Hayabusa photographed it in 2005.", "JAXA", "CC BY 4.0"),
        photo("commons", "Hayabusa_hover.jpg", "illustration", "Hayabusa collecting a sample (artist's rendering)", "An illustration of the sampling attempt in November 2005. This is not a photograph.", "NASA"),
        video("commons", "Hayabusa_reentry_from_Ames_Research_2010-06-13.ogv", "reentry-video", "Hayabusa's re-entry, filmed from a NASA DC-8", "The capsule and the breaking-up spacecraft, filmed from an airborne observatory.", "NASA Ames Research Center"),
    ],
    "dawn": [
        photo("commons", "Vesta_in_natural_color.jpg", "vesta", "Vesta in natural color", "Dawn orbited Vesta from July 2011 to September 2012.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
        photo("commons", "Vesta_northern_and_southern_hemispheres_pia15677.jpg", "vesta-hemispheres", "Vesta's two hemispheres", "The south is dominated by the huge Rheasilvia impact basin.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
        photo("commons", "Ceres_RC2_single_frame_by_Dawn,_19_February_2015.jpg", "ceres-approach", "Ceres on approach", "Dawn reached Ceres on March 6, 2015.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
        photo("commons", "PIA22485-CeresDwarfPlanet-OccatorCrater-LastLooks-20181101.jpg", "ceres-occator", "Occator Crater, one of Dawn's last looks", "The bright deposits are salts left behind when briny water reached the surface.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA", "Public domain"),
        video("commons", "CeresDwarfPlanet-OccatorCrater-DawnFlyover-20161215.webm", "occator-flyover", "Flying over Occator Crater", "An animation made from Dawn's images.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA", "Public domain"),
    ],
    "hayabusa2": [
        photo("commons", "162173_Ryugu_brightened.png", "ryugu", "Asteroid Ryugu", "A diamond-shaped rubble pile about 1 km across, imaged in 2018.", "JAXA, University of Tokyo and collaborators", "CC BY 4.0"),
        photo("commons", "41550_2021_1550_Fig5_ESM.jpg", "samples", "Samples of Ryugu", "The capsule returned 5.4 g of rock and dust to Australia on December 6, 2020.", "JAXA and collaborators (Nature Astronomy)", "CC BY 4.0"),
        video("commons", "Movie_before_and_after_touchdown_on_Ryugu_taken_with_Hayabusa2's_small_monitor_camera_(CAM-H).webm", "touchdown", "Touchdown on Ryugu", "The second touchdown on July 11, 2019, filmed by the spacecraft's small monitor camera. A tantalum bullet fires at the surface and rock is thrown up.", "JAXA", "CC BY 4.0"),
        video("commons", "Animation_of_Hayabusa2_orbit_-_extended_mission.webm", "orbit", "Hayabusa2's orbit in its extended mission", "From Ryugu back to Earth and on toward asteroids Torifune and 1998 KY26.", "Wikimedia Commons contributor (see source page)", "CC BY-SA 4.0"),
    ],
    "osiris-rex": [
        photo("commons", "Bennu_mosaic_OSIRIS-REx_(square).png", "bennu-mosaic", "Bennu, a mosaic of OSIRIS-REx images", "A mosaic of 12 PolyCam images taken from 24 km on December 2, 2018.", "NASA/Goddard/University of Arizona"),
        photo("commons", "Bennu’s_boulder-covered_surface_20190411_bennu_bird_rock_0.png", "boulders", "Bennu's boulder-covered surface", "Bennu turned out to be a rubble pile with far more boulders than expected.", "NASA/Goddard/University of Arizona"),
        photo("commons", "OSIRIS-REx_candidate_sample_sites_on_Bennu.png", "sites", "The four candidate sample sites", "Nightingale, in the north, was chosen on August 12, 2019.", "NASA/Goddard/University of Arizona"),
        photo("commons", "OSIRIS-REx_Sample_Return_(NHQ202309240002).jpg", "capsule", "The sample capsule in Utah", "The capsule touched down at the Utah Test and Training Range on September 24, 2023.", "NASA/Keegan Barber"),
        video("commons", "OSIRIS-REx-AsteroidBennu-TakingSample-20201020.webm", "tag", "Touch-and-Go at Nightingale", "Images from the spacecraft's SamCam camera as it touched Bennu on October 20, 2020. Its sampler head touched the surface for about 6 seconds before the spacecraft backed away.", "NASA/Goddard/University of Arizona"),
        video("commons", "OSIRIS-REx_Sampling_Before_and_After_(Dated_Frames).gif", "tag-before-after", "Before and after the sample grab", "Frames from before and after the touchdown show the surface disturbed by the spacecraft.", "NASA/Goddard/University of Arizona"),
    ],
    "lucy": [
        photo("commons", "NHQ202110160012_-_Lucy_Spacecraft_Launch.jpg", "launch", "Lucy lifts off", "An Atlas V launched Lucy on October 16, 2021 at 09:34 UTC.", "NASA/Joel Kowsky"),
        photo("commons", "Lucy_spacecraft_trajectory.png", "trajectory", "Lucy's route", "Lucy alternates between the Greek camp (ahead of Jupiter) and the Trojan camp (behind it).", "NASA/Goddard/SwRI"),
        photo("commons", "Dinkinesh_First_Look_L'LORRI.png", "dinkinesh", "Dinkinesh and Selam", "On November 1, 2023, Lucy found that the small asteroid Dinkinesh has a moon, itself two bodies stuck together.", "NASA/Goddard/SwRI/Johns Hopkins APL"),
        photo("commons", "Donaldjohanson_Combined.png", "donaldjohanson", "Asteroid Donaldjohanson", "Lucy flew past this small asteroid on April 20, 2025.", "NASA/Goddard/SwRI/Johns Hopkins APL"),
        video("commons", "Lucy_Observations_of_Asteroid_Donaldjohanson_(SVS5628_-_LLORRI_DJ_fullinfo).webm", "donaldjohanson-approach", "Approach to Donaldjohanson", "Images from Lucy's L'LORRI camera during the flyby.", "NASA/Goddard/SwRI/Johns Hopkins APL"),
    ],
    "dart": [
        photo("commons", "Dimorphos_from_DART_aprox._3_sec_before_impact.jpg", "last-seconds", "Dimorphos, seconds before impact", "One of DART's last images, taken a few seconds before it hit the 160 m moonlet of Didymos.", "NASA/Johns Hopkins APL"),
        photo("commons", "Penultimate_image_of_Dimorphos_by_DART.png", "penultimate", "The next-to-last image", "Boulders are scattered across Dimorphos.", "NASA/Johns Hopkins APL"),
        photo("commons", "Aftermath_of_DART_collision_with_Dimorphos_captured_by_LICIACube.png", "licia-aftermath", "Ejecta seen by LICIACube", "The Italian CubeSat LICIACube flew by about three minutes after the impact and photographed the dust cloud.", "ASI/NASA"),
        photo("commons", "Hubble_view_of_Dimorphos_ejecta_(October_8).png", "hubble-tail", "The ejecta tail seen by Hubble", "Twelve days after impact, a long tail of debris streamed from the Didymos system.", "NASA/ESA/STScI/Hubble"),
        video("commons", "Dart_impact_replay.webm", "impact", "DART's final 5.5 minutes", "A compiled time-lapse of images from DART's camera, DRACO, until impact on September 26, 2022.", "NASA/Johns Hopkins APL"),
    ],
    "psyche": [
        photo("commons", "Psyche_Liftoff_(KSC-20231013-PH-KLS01_0067).jpg", "launch", "Psyche lifts off", "A Falcon Heavy launched Psyche on October 13, 2023.", "NASA/Kim Shiflett"),
        photo("commons", "Crescent_Mars_Psyche.png", "mars", "Mars from Psyche", "Psyche flew past Mars in May 2026 for a gravity assist.", "NASA/JPL-Caltech/ASU"),
        photo("commons", "Psyche_illustration.jpg", "illustration", "Psyche (artist's concept)", "An illustration of the metal-rich asteroid. No spacecraft has visited it yet.", "NASA/JPL-Caltech/ASU"),
        photo("commons", "Psyche_asteroid_eso.jpg", "vlt", "Psyche seen from Earth", "Views of Psyche from ESO's Very Large Telescope.", "ESO/L. Calçada, SPHERE", "CC BY 4.0"),
    ],
    "hera": [
        photo("commons", "Hera_spacecraft_design.jpg", "design", "Hera", "ESA's Hera spacecraft, built to survey the Didymos system that DART hit.", "ESA", "CC BY 4.0"),
        photo("commons", "Deimos_Over_Mars,_Terra_Sabaea_-_ESA_Hera_Mission_(54386120493).jpg", "deimos", "Deimos over Mars, seen by Hera", "Hera photographed Deimos on March 12, 2025, while on the way to Didymos.", "ESA/Hera"),
        photo("esa", "https://media.esa.int/global/public/common/misc/2026/12/b.png?dl", "didymos-aligned", "Dimorphos in front of Didymos", "Hera’s Asteroid Framing Camera photographed Dimorphos passing in front of Didymos on December 7, 2026, from 27 km away.", "ESA", "ESA Standard Licence", "https://www.esa.int/media/dimorphos-moonlet-in-front-of-didymos-asteroid"),
        photo("esa", "https://media.esa.int/global/public/common/misc/2026/12/ds9-didymos-low-phase-2026-12-14-00-25-afc1-18.png?dl", "didymos-low-phase", "Didymos and Dimorphos in sunlight", "Hera photographed Didymos and Dimorphos from 13.8 km on December 14, 2026, with the Sun behind the spacecraft.", "ESA", "ESA Standard Licence", "https://www.esa.int/media/low-phase-angle-view-of-didymos-and-dimorphos-asteroids"),
        photo("esa", "https://media.esa.int/global/public/common/misc/2026/12/afc-par-sc-afc1-1-067753288-1.png?dl", "didymos-shadow", "Dimorphos casting a shadow on Didymos", "Hera’s Asteroid Framing Camera recorded Dimorphos casting a shadow across Didymos on December 10, 2026, from 25 to 30 km away.", "ESA", "ESA Standard Licence", "https://www.esa.int/media/still-image-of-dimorphos-casting-shade-on-didymos"),
    ],
    "new-horizons": [
        photo("commons", "Reworked_composite_image_of_Arrokoth.png", "arrokoth", "Arrokoth", "New Horizons photographed this contact binary on January 1, 2019, from 6,700 km.", "NASA/Johns Hopkins APL/Southwest Research Institute/Roman Tkachenko"),
        photo("commons", "UltimaThule-ColorVariation-20190318_(cropped).png", "arrokoth-color", "Arrokoth's color", "Arrokoth is reddish, with a brighter neck between the two lobes.", "NASA/Johns Hopkins APL/SwRI"),
        photo("commons", "NASA-UltimaThule-Geology-NewHorizons-20190318.jpg", "arrokoth-geology", "Arrokoth's geology", "The two lobes, called Wenu and Weeyo, with Comet 67P shown to scale.", "NASA/Johns Hopkins APL/SwRI"),
        video("commons", "New_Horizons_Approach_to_Arrokoth.ogv", "approach", "New Horizons' approach to Arrokoth", "A movie made from images taken during the approach.", "NASA/Johns Hopkins APL/SwRI"),
    ],
    "halley": [
        photo("commons", "Comet_P-Halley_1910_(noao-02804).jpg", "halley-1910", "Halley's Comet in 1910", "A photographic plate from the 1910 return, shown in false color, from the archives of Lowell Observatory.", "Lowell Observatory / NOIRLab"),
        photo("commons", "Lspn_comet_halley.jpg", "halley-1986", "Halley's Comet in March 1986", "The comet on March 8, 1986, a few days before the spacecraft flybys.", "NASA / W. Liller"),
        photo("commons", "Comet_Halley_close_up.jpg", "giotto", "The nucleus seen by Giotto", "ESA's Giotto took this image of the dark nucleus from about 2,000 km on March 14, 1986. Bright jets of dust rise from its sunlit side.", "ESA / MPS (Giotto)"),
        photo("commons", "Halley's_comet_(eso9103b).jpg", "halley-1991", "Halley's Comet in 1991", "A collage of ESO telescope images from 1991, when the comet was beyond the orbit of Saturn and suddenly threw out a cloud of dust.", "ESO"),
        photo("commons", "Bayeux_Tapestry_32-33_comet_Halley_Harold.jpg", "bayeux", "Halley's Comet on the Bayeux Tapestry", "Made in the 1070s, the tapestry shows people pointing at the comet that came in 1066. The words say they are wondering at the star.", "Bayeux Tapestry, 11th century (Wikimedia Commons)", "Public domain"),
    ],
    "hale-bopp": [
        photo("commons", "Comet-Hale-Bopp-29-03-1997_hires_adj.jpg", "salzgeber", "Comet Hale-Bopp on March 29, 1997", "The comet a week after it passed closest to Earth, with its pale dust tail and straight blue gas tail.", "Philipp Salzgeber"),
        photo("commons", "Comet_Hale-Bopp_from_Space_Shuttle_Columbia_(STS-83).jpg", "columbia", "Hale-Bopp from the Space Shuttle", "Photographed from orbit in April 1997 during the STS-83 mission of the Space Shuttle Columbia.", "NASA"),
        photo("commons", "The_unusual_tails_of_comet_Hale-Bopp_-_Eso9806a.jpg", "tails", "The tails of Hale-Bopp", "An ESO image that picked out the comet's dust tail, its blue gas tail, and a faint third tail of sodium atoms.", "ESO"),
        photo("commons", "Comet_Hale-Bopp_(opo9708a).jpg", "nucleus", "The nucleus seen by Hubble", "A Hubble Space Telescope image of the comet's nucleus and the dust coming out of it.", "NASA / ESA / Hubble"),
    ],
    "hyakutake": [
        photo("commons", "Comet_Hyakutake_by_Bill_Ingalls.jpg", "ingalls", "Comet Hyakutake in 1996", "The comet with its long tail, photographed in 1996 by NASA's Bill Ingalls.", "NASA / Bill Ingalls"),
        photo("commons", "Close-Up_of_Nucleus_of_Comet_Hyakutake_(1996-14-411).jpg", "nucleus", "A close-up of the nucleus", "Hubble's view of the small nucleus and the jets of dust around it, taken in March 1996 near the comet's closest approach.", "NASA / Hubble Space Telescope"),
        photo("commons", "Comet_Hyakutake_develops_two_tails_-_Eso9614a.jpg", "tails", "Two tails", "An ESO image showing the comet's ion and dust tails growing as it neared the Sun.", "ESO"),
    ],
    "mcnaught": [
        photo("commons", "A_cometary_show_-_Eso0705e.jpg", "cometary-show", "Comet McNaught over Paranal", "The comet low in the sky over ESO's Paranal Observatory in Chile in January 2007.", "ESO"),
        photo("commons", "A_cometary_\"aurora\"_at_Paranal_(eso0705f).jpg", "paranal-aurora", "A cometary aurora at Paranal", "The glow of the comet's tail above the observatory at Paranal, Chile.", "ESO"),
        photo("commons", "2007-01-23_20-18-13_ParliamentHouseComet.jpg", "parliament-house", "McNaught over Parliament House, Canberra", "The comet in the evening sky above Australia's Parliament House on January 23, 2007.", "Wikimedia Commons contributor (see source page)"),
    ],
    "neowise": [
        photo("commons", "2020.07.11-NEOWISE_04原檔_(51361637362).jpg", "neowise-cc0", "Comet NEOWISE on July 11, 2020", "The comet in the northern sky in the middle of July 2020.", "Wikimedia Commons contributor (see source page)"),
        photo("commons", "2020_F3_(NEOWISE)_(Nico_Carver).jpg", "carver", "Comet NEOWISE over the night sky", "A photograph showing the comet's dust tail curving behind its bright head.", "Nico Carver"),
        photo("commons", "2020_F3_NEOWISE_Comet_&_ISS.jpg", "iss", "NEOWISE and the International Space Station", "A long exposure shows the space station crossing the sky near the comet.", "Laurie Nevay"),
    ],
    "tsuchinshan-atlas": [
        photo("commons", "Comet_C2023_A3_Tsuchinshan-ATLAS.jpg", "atlas-a3", "Comet Tsuchinshan-ATLAS", "The comet in the evening sky in October 2024.", "Wikimedia Commons contributor (see source page)"),
        photo("commons", "Comet_Tsuchinshan–ATLAS_over_Ohio_(Composite).jpg", "ohio", "The comet over Ohio", "A composite of exposures taken in October 2024.", "Wikimedia Commons contributor (see source page)"),
        video("commons", "Timelapse_of_Comet_2023_A3_(Tsuchinshan–ATLAS).gif", "timelapse", "A time-lapse of the comet", "A time-lapse of the comet's tail in the evening sky.", "Wikimedia Commons contributor (see source page)"),
    ],
    "shoemaker-levy-9": [
        photo("commons", "Comet_P-Shoemaker-Levy_9-_The_\"String_of_Pearls\"_Comet_(1993-22-116).jpg", "pearls", "The string of pearls", "Hubble's view in 1993 of the comet's fragments, strung out in a line like pearls.", "NASA / ESA / Hubble Space Telescope"),
        photo("commons", "Hubble_Space_Telescope_view_of_a_Comet_on_a_Collision_Course_with_Jupiter_(1994-13-148).jpg", "collision-course", "A comet on a collision course", "Hubble's view of the fragments in May 1994, a couple of months before they hit Jupiter.", "NASA / ESA / Hubble Space Telescope"),
        photo("commons", "Hubble_image_of_comet_Shoemaker-Levy_first_fragment_impact_with_Jupiter_(opo9428a).jpg", "first-impact", "The first impact", "Hubble's image of the plume from the first fragment to hit, at the edge of Jupiter, on July 16, 1994.", "NASA / ESA / Hubble Space Telescope"),
        photo("commons", "Impact_site_of_fragment_G.png", "g-impact", "The impact site of fragment G", "The dark scar made by fragment G in Jupiter's clouds.", "NASA / Hubble Space Telescope (see source page)"),
        photo("commons", "\"Bruised\"_Jupiter_as_Seen_on_Last_Day_of_Comet_P-Shoemaker-Levy_9_Impacts_(1994-37-182).jpg", "bruised", "A bruised Jupiter", "On July 22, 1994, the last day of the impacts, Jupiter's southern hemisphere was covered with dark scars.", "NASA / Hubble Space Telescope"),
        photo("commons", "Comet_Shoemaker-Levy_9_Impact_Sites_on_Jupiter_(1994-44-210).jpg", "scars", "The impact sites", "Hubble's view of the scars the fragments left on Jupiter.", "NASA / Hubble Space Telescope"),
        video("nasa", "299_ImpactsOfSL9", "sciencecast", "The lasting impacts of Comet Shoemaker-Levy 9", "A NASA ScienceCast on the July 1994 impacts and what they taught us. NASA's full-quality file is about 130 MB, so this is a smaller copy.", "NASA ScienceCasts", seconds=600),
    ],
    "oumuamua": [
        photo("commons", "1I-2017_U1_(‘Oumuamua)_(rama171025_gri_cc).jpg", "vlt", "‘Oumuamua seen by the Very Large Telescope", "A color image from October 25, 2017, in which the interstellar visitor is a faint dot.", "ESO / K. Meech et al."),
        photo("commons", "Combined_deep_image_of_`Oumuamua_from_the_VLT_and_other_telescopes_(annotated)_(eso1737b).jpg", "deep", "A deep image of ‘Oumuamua", "A deep image from the Very Large Telescope and other telescopes. The object is marked at the center.", "ESO / K. Meech et al."),
        photo("commons", "Predicted_position_of_`Oumuamua_versus_observed_position_(eso1820b).jpg", "position", "Where ‘Oumuamua was predicted to be, and where it was", "The extra push it got as it left the Sun shifted its position slightly from the path it would have taken with gravity alone.", "ESO"),
    ],
    "borisov": [
        photo("commons", "Comet-2IBorisov-HubbleST-20191016.png", "hubble-borisov", "Comet Borisov seen by Hubble", "Hubble's view of the first known interstellar comet in October 2019, with its bright core and dust tail.", "NASA / ESA / Hubble Space Telescope"),
        photo("commons", "Gemini_Observatory_Captures_Multicolor_Image_of_First-ever_Interstellar_Comet_-_Noirlab1907a.jpg", "gemini", "Borisov seen by Gemini", "A color image of the comet from the Gemini North telescope in Hawaii, taken in September 2019.", "Gemini Observatory / NSF's NOIRLab / AURA"),
        photo("commons", "Comet_2I-Borisov_(2020-26-4648).png", "hubble-2020", "Borisov, from Hubble in 2020", "A later Hubble view of the interstellar comet as it moved away.", "NASA / ESA / Hubble Space Telescope"),
        photo("commons", "Artist’s_impression_of_the_surface_of_interstellar_comet_2I-Borisov_(eso2106b).jpg", "artist", "Borisov's surface (artist's impression)", "An illustration of what the comet's surface might look like. It is not a photograph.", "ESO"),
        video("commons", "Video-NASA-InterstellarComet-2IBorisov-HubbleST-20191016.webm", "hubble-video", "Borisov in motion", "A Hubble sequence in which the comet moves against the background stars.", "NASA / ESA / Hubble Space Telescope"),
    ],
    "atlas-3i": [
        photo("commons", "NASA’s_SPHEREx_Examines_Comet_3I-ATLAS’s_Coma_(PIA26720).png", "spherex", "3I/ATLAS seen by SPHEREx", "NASA's SPHEREx space telescope imaged the comet's coma, the cloud of gas and dust around its nucleus.", "NASA / JPL-Caltech"),
        photo("commons", "NSF–DOE_Rubin_Observatory_December_2025_Image_of_Interstellar_Traveler_(iotw2628a).jpg", "rubin-december", "3I/ATLAS in December 2025", "An image from the Rubin Observatory in Chile, taken as the comet passed Earth.", "NSF–DOE Vera C. Rubin Observatory"),
        photo("commons", "ESA’s_Mars_and_Jupiter_missions_observe_comet_3I-ATLAS_ESA512908.png", "mars-jupiter", "The comet seen from Mars and Jupiter missions", "Views of the comet from ESA's missions at Mars and on the way to Jupiter.", "ESA"),
        photo("commons", "NSF–DOE_Rubin_Observatory_Spotted_Comet_3I-ATLAS_Ten_Days_Before_Discovery_(iotw2606a).jpg", "rubin-discovery", "Spotted before it was found", "Rubin Observatory images from June 21, 2025 show the comet ten days before its discovery.", "NSF–DOE Vera C. Rubin Observatory"),
        video("nasa", "GSFC_3IATLAS_Briefing", "briefing", "NASA briefing on 3I/ATLAS", "The November 19, 2025 NASA media briefing that shared new images of the comet from many missions. It is long, and it streams from NASA's site, so it is not part of this site's download.", "NASA", quality="small", remote=True),
    ],
    "duende": [
        photo("commons", "Asteroid_2012_DA14_Speeds_Away_from_Earth_(noao1302b).jpg", "speeds-away", "Duende speeding away from Earth", "A team led by Nicholas Moskovitz (MIT) tracked the asteroid after its pass with telescopes including the 2.1 m telescope at Kitt Peak, Arizona. The image is from February 16, 2013, the day after the pass.", "NOIRLab / NSF / AURA / N. Moskovitz"),
        photo("commons", "Asteroid_2012_DA14_(video)_(8475587375).jpg", "samford", "Duende crossing the sky", "A frame from a movie by the Samford Valley Observatory in Brisbane, Australia at 12:59 UTC on February 15, 2013, as the asteroid neared its closest approach.", "J. Bradshaw, Samford Valley Observatory, via NASA Goddard"),
        photo("commons", "Asteroid_2012_DA14_on_Feb_15,_2013.jpg", "trajectory", "The path of Duende past Earth", "A graphic of the asteroid's trajectory on February 15, 2013, looking down from above Earth's north pole. It passes inside the ring of geostationary satellites.", "NASA/JPL-Caltech"),
        photo("commons", "Orbit_of_2012_DA14_and_Chelyabinsk_meteor.jpg", "chelyabinsk", "Duende's orbit and the Chelyabinsk meteor", "The two objects were unrelated: the Chelyabinsk meteoroid came from a very different orbit.", "NASA/MSFC Meteoroid Environment Office"),
    ],
    "apophis": [
        photo("commons", "PIA24168-Asteroid-99942Apophis-RadarImages-20210326.jpg", "radar", "Apophis in radar", "Radar images from the Goldstone and Green Bank telescopes in March 2021. They sharpened its orbit.", "NASA / JPL-Caltech and NSF / AUI / GBO"),
        photo("commons", "Asteroid_Apophis_2029_Earth_Flyby_–_Orbit_Visualizations_(SVS5651_-_apex_earth_flyby_wide_moving_03_00580).jpg", "flyby-orbit", "Apophis passing Earth in 2029", "A visualization of the asteroid's path past Earth on April 13, 2029.", "NASA / Scientific Visualization Studio"),
        video("commons", "Asteroid_Apophis_2029_Earth_Flyby_–_Orbit_Visualizations_(SVS5651_-_apex_earth_flyby_wide_moving_03_2160p60).webm", "flyby-video", "The 2029 flyby", "An animation of Apophis's path past Earth in 2029.", "NASA / Scientific Visualization Studio"),
    ],
    "phaethon": [
        photo("commons", "PIA22185.tif", "radar", "Phaethon in radar", "Radar images from the Arecibo telescope on December 17, 2017, show a nearly round body with a ridge.", "NASA / JPL-Caltech / Arecibo"),
        photo("commons", "Phaeton-trail-copy.jpg", "trail", "A dust trail along Phaethon's orbit", "Parker Solar Probe's camera saw this faint trail of dust in 2018.", "NASA / Naval Research Laboratory / Parker Solar Probe"),
    ],
    "toutatis": [
        photo("commons", "Asteroid_(4179)_Toutatis_passes_the_Earth_(eso0430b).jpg", "eso-2004", "Toutatis passing Earth in 2004", "An ESO telescope image from 2004, when the asteroid was about 1.5 million km away.", "ESO"),
        photo("commons", "4179_Toutatis.png", "change2", "Toutatis from Chang’e 2", "A picture from China's Chang’e 2 spacecraft, which passed the asteroid in December 2012.", "Jiang et al. 2015, Scientific Reports (Chang’e 2)"),
        photo("commons", "Asteroid_4179_Toutatis.jpg", "change2-closeup", "A closer view from Chang’e 2", "Another image from the Chang’e 2 flyby, showing a boulder-strewn surface and a large crater.", "Jiang et al. 2015, Scientific Reports (Chang’e 2)"),
    ],
    "ceres": [
        photo("commons", "Ceres_-_RC3_-_Haulani_Crater_(22381131691)_(cropped).jpg", "color", "Ceres in approximate natural color", "Dawn’s pictures of Ceres, combined in red, green and blue filters, by Justin Cowart. Ceres is a dark, gray-brown world.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA; processing by Justin Cowart"),
        photo("nasa", "PIA19889", "bright-spots", "Occator’s bright spots", "Dawn’s view of the bright areas in Occator Crater, in 2015, the brightest on Ceres.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
        photo("nasa", "PIA20694", "occator", "Occator Crater and carbonates", "Dawn’s map of the minerals in Occator Crater. The bright spots are sodium carbonate, a salt.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
        photo("commons", "Lone_conical_mountain_on_Ceres_from_HAMO.jpg", "ahuna", "Ahuna Mons", "The lone, steep mountain, about 4 km high, which is probably a volcano of frozen mud.", "NASA/JPL-Caltech/UCLA/MPS/DLR/IDA"),
    ],
    "eris": [
        photo("commons", "Hubble_ACS_image_of_Eris.jpg", "hubble", "Eris seen by Hubble", "Hubble’s image of Eris, about 10 billion miles away. At that distance it is no more than a dot of light.", "NASA, ESA and M. Brown (Caltech)"),
        photo("commons", "Hubble_Dysnomia_orbit_overlay.jpg", "dysnomia", "Dysnomia’s orbit", "Hubble’s image with the path of the moon Dysnomia around Eris overlaid. Dysnomia takes about 16 days to go around.", "NASA, ESA and M. Brown (Caltech)"),
        photo("commons", "Eris_and_moon_Dysnomia_JWST_NIRCam.jpg", "jwst", "Eris and Dysnomia, seen by JWST", "The James Webb Space Telescope’s near-infrared camera on August 23, 2024. The spikes are caused by the telescope’s mirror.", "NASA/ESA/CSA JWST NIRCam; Ana Carolina de Souza Feliciano et al.; Melina Thévenot"),
        photo("commons", "ESO-L._Calçada_-_Eso1142c_(by).jpg", "artist", "Eris (artist’s impression)", "An illustration of Eris, with its moon and the faraway Sun. It is not a photograph: no one has seen the surface of Eris.", "ESO/L. Calçada and Nick Risinger"),
        photo("commons", "The_occultation_of_the_dwarf_planet_Eris_in_November_2010.jpg", "occultation", "The 2010 occultation", "A diagram of the path of the star across Eris on November 6, 2010, and the telescopes in Chile that saw it disappear.", "ESO/L. Calçada"),
    ],
    "haumea": [
        photo("commons", "Haumea_Hubble.png", "hubble-2015", "Haumea and its moons, from Hubble", "A Hubble image from June 30, 2015: Haumea in the center, with its two moons, Hiʻiaka and Namaka.", "NASA/ESA/Hubble; processed by Renerpho"),
        video("commons", "Haumea-moons-hubble.gif", "moons-2008", "Haumea’s moons in orbit", "A Hubble animation from May 2008. The brighter dot is the outer moon Hiʻiaka and the fainter dot is the inner moon Namaka.", "NASA/ESA/Hubble; M. Brown; processed by Nrco0e", seconds=20),
        video("commons", "Haumea_New_Horizons.gif", "new-horizons", "Haumea from New Horizons", "A blink of New Horizons images of Haumea, October 2007, as a faint dot among stars.", "NASA/JHUAPL/SwRI; D. Bamberger", seconds=20),
        video("commons", "Haumea_rotation_with_ring.gif", "ring-simulation", "Haumea’s ring (simulation)", "A computer simulation of Haumea spinning with its ring, with the geometry found in 2017. It is not a photograph.", "Tomruen (Wikimedia Commons)", seconds=30),
    ],
    "makemake": [
        photo("commons", "Makemake_and_NGC_4274_SDSS_2004-12-13_annotated.png", "sdss", "Makemake in 2004", "Makemake, circled, in an image from the Sloan Digital Sky Survey taken in December 2004, months before it was discovered.", "SDSS; processing by Nrco0e"),
        video("commons", "Makemake_New_Horizons_enhanced.gif", "new-horizons", "Makemake from New Horizons", "A blink of New Horizons images of Makemake, October 2007, as a faint dot among stars.", "NASA/JHUAPL/SwRI; D. Bamberger", seconds=20),
        photo("commons", "Makemake_and_its_moon.jpg", "moon-hubble", "Makemake and its moon", "Hubble’s image of Makemake, with the faint dark moon nicknamed MK 2 just above it.", "NASA, ESA and A. Parker and M. Buie (SwRI)"),
        photo("commons", "Makemake_moon_Hubble_two_images.jpg", "moon-pair", "Makemake’s moon in two Hubble images", "Two Hubble images of Makemake and the moon next to it.", "NASA, ESA, A. Parker and M. Buie (SwRI), W. Grundy (Lowell) and S. Benecchi (PSI)"),
        photo("commons", "Illustration_of_the_dwarf_planet_Makemake_(iau0806a).jpg", "artist-surface", "Makemake (artist’s impression)", "An illustration of Makemake’s red, icy surface. It is not a photograph: no one has seen the surface.", "IAU / M. Kornmesser (ESA/Hubble)"),
    ],
    "sedna": [
        photo("commons", "Sedna_PRC2004-14d.jpg", "hubble", "Sedna seen by Hubble", "Hubble’s image of Sedna in March 2004. It is just a point of light, because it is so far away.", "NASA/ESA/Hubble"),
        video("commons", "Sedna_SDSS_2005-10-11+12_annotated.gif", "sdss", "Sedna moves between two nights", "Two Sloan Digital Sky Survey images from October 11 and 12, 2005. The arrow shows Sedna, which moves slowly against the stars.", "SDSS; processing by Nrco0e", seconds=20),
    ],
    "swift-tuttle": [
        photo("commons", "Comet_Swift-Tuttle_1862_III_by_Julius_Schmidt.jpg", "schmidt-1862", "Swift–Tuttle in 1862", "A drawing of the comet by Julius Schmidt in August 1862.", "J. F. Julius Schmidt"),
        photo("commons", "A466_1992-11-25_109PSwift-Tuttle.jpg", "calar-alto-1992", "Swift–Tuttle in 1992", "The comet on November 25, 1992, photographed with the Schmidt telescope of the Calar Alto Observatory.", "Landessternwarte Heidelberg-Königstuhl (Calar Alto)"),
        photo("commons", "Swift-Tuttle_Comet_Particles.jpg", "iss-perseid", "A Perseid, from space", "A Perseid meteor, a speck of dust from Swift–Tuttle, seen from the International Space Station on August 13, 2011.", "NASA / Ron Garan"),
        video("commons", "Animation_of_109P／Swift–Tuttle's_close_approach_to_Earth.gif", "earth-2126", "The 2126 pass (animation)", "An animation of the predicted pass of Swift–Tuttle by Earth in 2126, from JPL Horizons data.", "Phoenix7777 (Wikimedia Commons), JPL Horizons data", seconds=30),
    ],
    "encke": [
        photo("commons", "Comet_Encke_from_MESSENGER.png", "messenger", "Encke seen by MESSENGER", "The comet on November 17, 2013, photographed by NASA’s MESSENGER at Mercury, 3.7 million km away.", "NASA/Johns Hopkins APL/Carnegie Institution of Washington"),
        video("commons", "Encke_tail_rip_off.ogv", "tail-rip", "Encke’s tail ripped off", "NASA’s STEREO saw a burst from the Sun tear off Encke’s tail on April 20, 2007.", "NASA / STEREO", seconds=30),
        video("commons", "STEREO-A_view_of_Comet_ISON_and_Comet_Encke_(HI1,_November_2013).ogv", "stereo-pair", "Encke and ISON, seen by STEREO", "STEREO’s wide-field camera in November 2013, with Comet Encke and Comet ISON passing the Sun. It streams from Wikimedia, not from this site.", "NRL / NASA STEREO / CIOC", remote=True),
    ],
    "ikeya-seki": [
        photo("commons", "Comet_Ikeya-Seki_Noao-01854.jpg", "noirlab", "Ikeya–Seki on October 29, 1965", "The comet’s tail in the dawn sky, photographed by Roger Lynds on film.", "R. Lynds / NOIRLab / NSF / AURA"),
        photo("commons", "Ikeyaseki_tail_30Oct1965.jpg", "tail-1965", "Ikeya–Seki’s tail, October 30, 1965", "A photograph of the comet and its tail from Table Mountain Observatory in California.", "James W. Young (TMO/JPL/NASA)"),
        photo("commons", "Ikeyaseki_nucleus_6Nov1965.jpg", "nucleus-1965", "Ikeya–Seki’s two nuclei", "A photograph on November 6, 1965 that shows two nuclei very close together.", "James W. Young (TMO/JPL/NASA)"),
    ],
    "ison": [
        photo("commons", "HubbleSite-C2012S1-20130410.jpg", "hubble", "ISON seen by Hubble", "Hubble’s image of the comet on April 10, 2013, when it was about 4.2 AU from the Sun.", "NASA, ESA and Z. Levay (STScI)"),
        photo("commons", "Comet_ISON_(C-2012_S1)_by_TRAPPIST_on_2013-11-15.jpg", "trappist", "ISON on November 15, 2013", "An image from ESO’s TRAPPIST telescope at La Silla, Chile, a few days before perihelion.", "TRAPPIST / E. Jehin / ESO"),
        photo("commons", "Hi1a_ison_by_STEREO,_25_Nov.jpg", "stereo", "ISON seen by STEREO", "A view from the STEREO-A spacecraft on November 25, 2013, three days before perihelion.", "NASA / STEREO"),
        video("commons", "Comet_ISON_Approaches_Perihelion.ogv", "approach", "ISON approaches the Sun", "A NASA animation of ISON nearing the Sun.", "NASA / Goddard Space Flight Center", seconds=60),
    ],
    "great-comet-1811": [
        photo("commons", "Comet_of_1811.jpg", "smyth", "The comet, drawn by W. H. Smyth", "A drawing by William Henry Smyth, an English astronomer, printed in Amédée Guillemin’s The Heavens (1886).", "W. H. Smyth, in A. Guillemin, The Heavens"),
        photo("commons", "1811CometIlustration.jpg", "illustration", "The comet on October 15, 1811", "An engraving of the comet seen from Otterbourne Hill in England on October 15, 1811.", "Henry Richard Cook"),
        video("commons", "Great_Comet_of_1811_animation.webm", "animation", "The comet’s path (animation)", "A computer animation of the comet moving across the sky in 1811. It is not a photograph: none exist.", "Morn (Wikimedia Commons)", seconds=40),
    ],
    "great-comet-1882": [
        photo("commons", "Great_Comet_of_1882.jpg", "gill", "The comet photographed by David Gill", "One of the first good photographs of a comet, taken from the Cape of Good Hope in November 1882. It shows many stars behind the tail.", "David Gill / South African Astronomical Observatory"),
    ],
    "eros": [
        photo("commons", "PIA02467_NEAR's_First_Whole-Eros_Mosaic_from_Orbit.jpg", "mosaic", "The first whole-Eros mosaic", "NEAR Shoemaker’s mosaic of the whole asteroid, made from orbit in 2000.", "NASA/JPL/JHUAPL"),
        photo("commons", "Eros_-_PIA02923_(color).jpg", "color", "Eros in color", "A color version of a NEAR Shoemaker picture. Eros is a gray-brown, cratered rock.", "NASA/JPL/JHUAPL"),
        video("commons", "Eros_rotation_Dec._3-4_2000.gif", "rotation", "Eros turning", "A movie of a whole rotation of Eros, taken from 200 km on December 3–4, 2000.", "NASA / JHUAPL", seconds=30),
        photo("commons", "Erosregolith.jpg", "regolith", "Eros from 250 m up", "A picture from NEAR Shoemaker’s descent, with an area about 12 m across.", "NASA / JHUAPL"),
    ],
    "bennu": [
        photo("commons", "Bennu_mosaic_OSIRIS-REx_(square).png", "mosaic", "Bennu, a mosaic", "A mosaic of 12 PolyCam images taken by OSIRIS-REx on December 2, 2018, from 24 km.", "NASA/Goddard/University of Arizona"),
        video("commons", "Bennu_rotation_PolyCam_2018-12-02.webm", "rotation", "Bennu turning", "OSIRIS-REx’s PolyCam camera watching Bennu turn once, on December 2, 2018.", "NASA/Goddard/University of Arizona", seconds=30),
        photo("commons", "Bennu-Particle-Ejection-Event-20190119.jpg", "ejection", "Bennu throwing off particles", "A composite of two images taken on January 19, 2019, with the particles that Bennu had thrown off.", "NASA/Goddard/University of Arizona/Lockheed Martin"),
        photo("commons", "OSIRIS-REx_landing.jpg", "tag", "The view from the surface", "A picture from OSIRIS-REx just after it touched down on Bennu on October 20, 2020.", "NASA/Goddard/University of Arizona"),
        video("commons", "Animation_of_101955_Bennu_orbit_around_Earth_2128-2138.gif", "flyby-2135", "The 2135 pass (animation)", "An animation of the predicted pass of Bennu by Earth in 2135, from JPL Horizons data.", "Phoenix7777 (Wikimedia Commons), JPL Horizons data", seconds=30),
    ],}


def fetch(url, retries=6):
    for attempt in range(retries):
        try:
            with urlopen(Request(url, headers=UA), timeout=180) as response:
                return response.read()
        except HTTPError as error:
            if error.code not in (429, 503):
                raise
            time.sleep(10 * (attempt + 1))
    raise RuntimeError("rate limited: " + url)


def commons_info(name):
    params = dict(action="query", format="json", titles="File:" + name.replace("_", " "), prop="imageinfo",
                  iiprop="url|size|extmetadata|mime", iiextmetadatafilter="LicenseShortName")
    data = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + urlencode(params)))
    page = next(iter(data["query"]["pages"].values()))
    info = (page.get("imageinfo") or [None])[0]
    if not info:
        raise ValueError("not found on Commons: " + name)
    meta = info.get("extmetadata") if isinstance(info.get("extmetadata"), dict) else {}
    license = meta.get("LicenseShortName", {}).get("value") or "Public domain"
    return info["url"], license, info["width"], info["height"]


def nasa_info(nasa_id, quality=None):
    assets = json.loads(fetch("https://images-api.nasa.gov/asset/" + quote(nasa_id)))["collection"]["items"]
    hrefs = [item["href"] for item in assets]
    for suffix in ((f"~{quality}.mp4",) if quality else ("~orig.jpg", "~large.jpg", "~medium.jpg")):
        match = next((href for href in hrefs if href.endswith(suffix)), None)
        if match:
            return match.replace(" ", "%20"), "Public domain (NASA)"
    raise ValueError("no image asset for " + nasa_id)


def source_page(item):
    if item["source"] == "commons":
        return "https://commons.wikimedia.org/wiki/File:" + quote(item["key"])
    if item["source"] == "esa":
        return item.get("page") or item["key"]
    return "https://images.nasa.gov/details/" + quote(item["key"])


def shrink_photo(raw, target):
    from io import BytesIO
    from PIL import Image
    image = Image.open(BytesIO(raw))
    if image.mode in ("I;16", "I;16B", "I;16L", "I"):
        # ESA Framing Camera downloads can be 16-bit grayscale. A plain RGB convert
        # treats those values as 8-bit and washes the asteroids out to white.
        image = image.point(lambda value: value / 256).convert("L")
    if image.mode in ("RGBA", "LA", "P"):
        background = Image.new("RGB", image.size, (0, 0, 0))
        converted = image.convert("RGBA")
        background.paste(converted, mask=converted.split()[-1])
        image = background
    else:
        image = image.convert("RGB")
    if image.width > MAX_WIDTH:
        image = image.resize((MAX_WIDTH, round(image.height * MAX_WIDTH / image.width)), Image.LANCZOS)
    image.save(target, "JPEG", quality=82, optimize=True, progressive=True)
    return image.width, image.height


def encode_video(raw, extension, target, seconds, start):
    temp = target.with_suffix(".source" + extension)
    partial = target.with_suffix(".partial.mp4")
    temp.write_bytes(raw)
    limit = seconds or MAX_SECONDS
    command = ["ffmpeg", "-y", "-loglevel", "error", "-ss", str(start), "-i", str(temp), "-t", str(limit), "-an",
               "-vf", "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease,scale=trunc(iw/2)*2:trunc(ih/2)*2",
               "-c:v", "libx264", "-crf", "31", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(partial)]
    subprocess.run(command, check=True)
    temp.unlink()
    partial.replace(target)
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height,duration", "-of", "json", str(target)],
                           check=True, capture_output=True, text=True)
    stream = json.loads(probe.stdout)["streams"][0]
    return int(stream["width"]), int(stream["height"]), round(float(stream.get("duration") or 0))


def main():
    wanted = set(sys.argv[1:])
    catalog = json.loads(CATALOG.read_text(encoding="utf-8")) if CATALOG.exists() else {}
    for mission, items in MEDIA.items():
        if wanted and mission not in wanted:
            continue
        folder = PUBLIC / mission
        folder.mkdir(parents=True, exist_ok=True)
        entry = {"photos": [], "videos": []}
        for item in items:
            if item["kind"] == "link":
                entry.setdefault("links", []).append(dict(id=item["slug"], title=item["title"], caption=item["caption"], credit=item["credit"],
                                                          license=item["license"], source=item["url"]))
                continue
            extension = ".mp4" if item["kind"] == "video" else ".jpg"
            file = folder / (item["slug"] + extension)
            if item["source"] == "commons":
                url, found_license, *_ = commons_info(item["key"])
            elif item["source"] == "esa":
                url, found_license = item["key"], item["license"] or "ESA Standard Licence"
            else:
                url, found_license = nasa_info(item["key"], item.get("quality") if item["kind"] == "video" else None)
            license = item["license"] or found_license
            if item["kind"] == "video" and item.get("remote"):
                if url.lower().split("?")[0].endswith(".gif"):
                    raise ValueError(f"{item['slug']}: an animated GIF cannot be played remotely")
                entry["videos"].append(dict(id=item["slug"], url=url.replace("http://", "https://"), title=item["title"], caption=item["caption"],
                                            credit=item["credit"], license=license, source=source_page(item), remote=True))
                continue
            record = dict(id=item["slug"], file=f"small-bodies/{mission}/{file.name}", title=item["title"], caption=item["caption"],
                          credit=item["credit"], license=license, source=source_page(item))
            if not file.exists():
                print("fetching", mission, item["slug"], license, flush=True)
                raw = fetch(url)
                if item["kind"] == "photo":
                    width, height = shrink_photo(raw, file)
                    record.update(width=width, height=height)
                else:
                    original = Path(url.split("?")[0]).suffix.lower() or ".bin"
                    width, height, duration = encode_video(raw, original, file, item.get("seconds"), item.get("start", 0))
                    record.update(width=width, height=height, seconds=duration)
                time.sleep(2)
            elif item["kind"] == "photo":
                from PIL import Image
                with Image.open(file) as image:
                    record.update(width=image.width, height=image.height)
            else:
                probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height,duration", "-of", "json", str(file)],
                                       check=True, capture_output=True, text=True)
                stream = json.loads(probe.stdout)["streams"][0]
                record.update(width=int(stream["width"]), height=int(stream["height"]), seconds=round(float(stream.get("duration") or 0)))
            entry["photos" if item["kind"] == "photo" else "videos"].append(record)
        catalog[mission] = entry
    CATALOG.parent.mkdir(parents=True, exist_ok=True)
    CATALOG.write_text(json.dumps(catalog, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    total = sum(path.stat().st_size for path in PUBLIC.rglob("*") if path.is_file())
    print(f"wrote {CATALOG} ({len(catalog)} missions), media on disk: {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()



