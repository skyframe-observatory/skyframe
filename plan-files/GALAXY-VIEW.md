# Milky Way zoom-out view

A voyage that starts at the Solar System, pulls out through the Oort cloud, surrounds the camera with nearby stars, and ends on a 3D Milky Way. Zooming back in returns to the Solar System, with planet orbits fading in the same way the Oort cloud appears when that layer is turned on. Overview and Help both point to Galaxy View, and the star in the top bar still opens it.

## Why this needs its own view

The usual Milky Way is a sky backdrop. It turns with the camera and has no depth, so scrolling out cannot reveal the galaxy as a 3D object. The Solar System scene also stops at the Oort cloud: about 100,000 AU, with the camera allowed a few times farther.

A true-scale zoom from Earth to the galaxy is possible in this scene if the voyage uses the same Earth-radius units all the way out:

| Landmark | Distance from the Sun |
| --- | --- |
| Earth | 1 AU |
| Neptune | about 30 AU |
| Outer Oort cloud | about 100,000 AU |
| Nearby stars | a few light-years |
| Galactic center | about 26,700 light-years |
| Milky Way disc | about 100,000 light-years across |

One light-year is about 63,241 AU. The camera far plane and zoom limit have to grow with that range, and the near plane has to rise as the camera pulls back so the depth buffer stays usable. The logarithmic depth buffer already in the viewer helps.

## Entry

Galaxy View in the Overview menu opens the voyage. One click on the SkyFrame star in the top bar opens the same voyage. The camera frames the Solar System from the Sun, planet orbits are shown, and a scale wheel appears on the right. Help mentions both the Overview entry and the star.

Earth, Now, Home, or any other camera preset leaves the voyage and restores the usual zoom limits.

## Zoom path

1. **Solar System.** Planet orbits stay visible. As the camera pulls past the planets, the Oort cloud model loads in, labeled as a model the same way it is in Orbits.
2. **Oort cloud.** Keep scrolling out. The cloud falls behind and nearby stars fade in at their published distances and sky directions.
3. **Nearby stars.** The camera sits among those stars. The sky backdrop begins to fade so the stars read as 3D points.
4. **Milky Way.** A 3D particle model of the barred spiral fades in: disc, arms, bulge, and a mark at the galactic center. The Sun is a labeled point in the Orion Arm. The model uses the measured size and orientation; it is still a model, not a star-by-star map.

Zooming in reverses the path. Stars and the galaxy fade, the Oort cloud drops away, and planet orbits load back in as the Solar System fills the view.

## Scale wheel

The wheel is a vertical logarithmic drum. It shows:

- the current camera distance from the Sun
- the region name: Solar System, Oort cloud, Nearby stars, or Milky Way
- tick marks for 1 AU, Neptune, the Oort cloud, nearby stars, and the galaxy

Drag the wheel, scroll it, or use the usual zoom controls. The number updates as the camera moves. Tick marks jump to those landmarks. A Solar System control on the wheel jumps back to the framed planet view without leaving the voyage. Back to Earth leaves the voyage.

## What stays labeled as a model

- The Oort cloud, because no object in it has been seen.
- The Milky Way mesh, because it is a 3D sketch of the galaxy’s size, arms, and bulge.

Nearby star positions use published right ascension, declination, and distance.

## Files

- `src/scene/galaxy/galaxyScale.ts` — units, zoom limits, region names, distance text
- `src/scene/galaxy/nearbyStars.ts` — nearby and bright-star catalog
- `src/scene/galaxy/GalaxyVoyage.tsx` — stars, galaxy particles, labels, fades
- `src/scene/GalaxyScaleWheel.tsx` — scale wheel
- `src/scene/SpaceView.tsx` — voyage camera reach, sky fade, layers
- `src/main.tsx` — secret entry, orbit and Oort loading, wheel wiring
