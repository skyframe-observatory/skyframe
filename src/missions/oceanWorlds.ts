/** Habitability notes and NASA imagery for ocean worlds shown in moon mission panels. */

export type OceanWorldImage = {
  file: string
  title: string
  alt: string
  caption: string
  credit: string
  source: string
}

export type OceanWorldNote = {
  headline: string
  paragraphs: string[]
  images: OceanWorldImage[]
  source: string
}

export const oceanWorldNotes: Partial<Record<string, OceanWorldNote>> = {
  europa: {
    headline: 'Subsurface ocean and the search for habitability',
    paragraphs: [
      'Europa’s icy shell covers a global saltwater ocean that may hold more liquid water than all of Earth’s oceans combined. Magnetometer data from Galileo showed the ice flexes in Jupiter’s magnetic field the way a salty ocean would, and surface geology—chaos terrain, ridges, and young fractures—suggests the ice and ocean exchange material.',
      'Where life could exist is not on the frigid surface, but in the ocean itself. Heat from tidal flexing may drive hydrothermal vents on the rocky seafloor, and chemistry exchanged through cracks or plumes could supply energy and nutrients. Hubble and later spacecraft have found evidence consistent with water-vapor plumes, which would sample ocean chemistry without drilling through the ice.',
      'NASA’s Europa Clipper, launched in 2024 and due at Jupiter in 2030, will fly by Europa dozens of times to measure ice thickness, ocean composition, and geology. ESA’s JUICE mission will also study Europa on its way to orbit Ganymede. Neither lands; both ask whether places below the ice could support life.',
    ],
    images: [
      {
        file: 'jupiter/ocean/europa-interior.jpg',
        title: 'Europa’s mysterious interior',
        alt: 'Cutaway artist concept of Europa showing an icy shell, global ocean, rocky interior, and possible seafloor vents and plumes.',
        caption: 'Artist’s concept (not to scale) of Europa’s ice shell, deep saltwater ocean, and rocky interior—possibly with hydrothermal vents and material venting through the ice.',
        credit: 'NASA / JPL-Caltech',
        source: 'https://science.nasa.gov/photojournal/europas-mysterious-interior-artists-concept-3/',
      },
      {
        file: 'jupiter/ocean/europa-chaos.jpg',
        title: 'Chaos terrain on Europa',
        alt: 'Galileo mosaic of Conamara Chaos, with broken, rotated ice blocks in a disrupted icy crust.',
        caption: 'Conamara Chaos shows ice blocks that shifted, rotated, and partly sank in warmer ice or slush—evidence that Europa’s surface has been resurfaced by material from below.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/pj-a-closer-look-at-chaos-on-europa/',
      },
      {
        file: 'jupiter/ocean/europa-plume.jpg',
        title: 'Water-vapor plume concept',
        alt: 'Artist concept of a water-vapor plume erupting from Europa’s icy south polar surface.',
        caption: 'Artist’s concept of a plume of water vapor over Europa. Hubble detected spectroscopic signs of plumes; if confirmed, flythroughs could sample ocean chemistry directly.',
        credit: 'NASA / ESA / K. Retherford / SwRI',
        source: 'https://science.nasa.gov/photojournal/artists-concept-of-europa-water-vapor-plume-2/',
      },
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/europa/',
  },
  ganymede: {
    headline: 'A buried ocean beneath ice and rock',
    paragraphs: [
      'Ganymede is the largest moon in the solar system and the only one with its own magnetic field. Galileo’s magnetometer found signatures consistent with a deep saltwater ocean sandwiched between layers of ice.',
      'Unlike Europa’s thinner shell, Ganymede’s ocean may sit under a much thicker ice crust, which makes it harder for ocean chemistry to reach the surface. Still, the combination of liquid water, rock, and an intrinsic magnetic field makes Ganymede a long-term target for habitability studies. ESA’s JUICE mission will enter orbit around Ganymede in the 2030s.',
    ],
    images: [
      {
        file: 'jupiter/ocean/ganymede-aurora.jpg',
        title: 'Auroral footprints of Ganymede’s ocean',
        alt: 'Hubble ultraviolet images of Ganymede’s auroral belts, used to infer a subsurface ocean.',
        caption: 'Hubble ultraviolet observations of Ganymede’s aurora helped confirm that a salty ocean lies beneath the ice—the rocking of the aurora matches the response expected from a conducting ocean.',
        credit: 'NASA / ESA',
        source: 'https://photojournal.jpl.nasa.gov/catalog/PIA19058',
      },
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/ganymede/',
  },
  callisto: {
    headline: 'Possible salty ocean under an ancient crust',
    paragraphs: [
      'Callisto is the most heavily cratered large moon—its surface looks largely unchanged for billions of years. Galileo’s magnetic and gravity data still leave room for a salty liquid layer deep under the ice and rock.',
      'Any ocean would be farther from the surface than Europa’s, so Callisto is a quieter, colder candidate. It remains part of the icy-moon habitability story: liquid water may be common in the outer solar system even on worlds that look geologically dead.',
    ],
    images: [
      {
        file: 'jupiter/ocean/callisto-interior.jpg',
        title: 'Callisto cutaway with ocean',
        alt: 'Artist cutaway of Callisto showing a thick ice shell, a thin blue ocean layer, and a rock–ice interior.',
        caption: 'Artist’s concept based on Galileo magnetometer data: a salty ocean may lie under roughly 200 km of ice on Callisto.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/callisto-cutaway-with-ocean-artists-concept/',
      },
    ],
    source: 'https://science.nasa.gov/jupiter/jupiter-moons/callisto/',
  },
  enceladus: {
    headline: 'An accessible ocean world',
    paragraphs: [
      'Enceladus hides a global ocean under its ice. Cassini flew through south-polar plumes and sampled water vapor, ice grains, salts, silica nanoparticles, and organic molecules—material that had been in contact with the ocean and, likely, a warm rocky seafloor.',
      'Among ocean moons, Enceladus is uniquely sampleable: the plumes vent ocean chemistry into space. That makes it a leading place to look for chemical signs of habitability, and ESA and NASA continue to study landed or plume-flythrough concepts.',
    ],
    images: [
      {
        file: 'saturn/enceladus-jets.jpg',
        title: 'South-polar plume jets',
        alt: 'Cassini image of bright jets of water vapor and ice erupting from Enceladus’s south pole.',
        caption: 'Cassini imaged jets of water vapor and ice escaping from the tiger-stripe fractures. Flying through the plume sampled material from the ocean below.',
        credit: 'NASA / JPL-Caltech / Space Science Institute',
        source: 'https://images.nasa.gov/details/PIA11688',
      },
    ],
    source: 'https://science.nasa.gov/saturn/moons/enceladus/',
  },
  titan: {
    headline: 'Organic chemistry, lakes, and a possible water ocean',
    paragraphs: [
      'Titan has a thick nitrogen atmosphere and lakes and seas of liquid methane and ethane—the only other place in the solar system with stable surface liquids. Huygens landed in 2005 and photographed a plain of rounded ice pebbles; Cassini mapped dunes, rivers, and polar seas for thirteen years.',
      'Cassini gravity and rotation data also point to a deep water–ammonia ocean under the ice. Prebiotic chemistry may run in the atmosphere and on the surface (Dragonfly will study that in the 2030s), while any life as we know it would more likely need the buried water ocean—or unusual chemistry in the hydrocarbon lakes.',
    ],
    images: [
      {
        file: 'saturn/ocean/titan-lakes.jpg',
        title: 'Northern lakes and seas',
        alt: 'Cassini radar mosaic of Titan’s north polar lakes and seas of liquid methane and ethane.',
        caption: 'Cassini radar mosaic of Titan’s north polar region. Dark areas are lakes and seas of liquid methane and ethane—stable surface liquids beyond Earth.',
        credit: 'NASA / JPL-Caltech / ASI / USGS',
        source: 'https://photojournal.jpl.nasa.gov/catalog/PIA20016',
      },
    ],
    source: 'https://science.nasa.gov/saturn/moons/titan/',
  },
  triton: {
    headline: 'Active ice and a possible subsurface ocean',
    paragraphs: [
      'Voyager 2 found cantaloupe terrain, nitrogen frost, and dark plumes on Triton—signs of a young, active surface. Models of Triton’s capture and tidal heating leave open the possibility of a subsurface ocean today.',
      'Triton is less explored than Europa or Enceladus, but it sits on the same habitability map: an icy outer-solar-system world where liquid water may persist under the ice, waiting for a dedicated mission.',
    ],
    images: [
      {
        file: 'neptune/ocean/triton-mosaic.jpg',
        title: 'Global color mosaic of Triton',
        alt: 'Voyager 2 color mosaic of Triton showing a pink south polar cap, dark streaks, and mottled icy terrain.',
        caption: 'Voyager 2 took the frames for this global color mosaic during its 1989 flyby. Dark streaks on the pink south polar cap are deposits from geyser-like plumes, some of which were active during the encounter.',
        credit: 'NASA/JPL/USGS',
        source: 'https://science.nasa.gov/photojournal/global-color-mosaic-of-triton/',
      },
      {
        file: 'neptune/ocean/triton-plume.jpg',
        title: 'A dark plume on Triton',
        alt: 'Two Voyager 2 panels of Triton’s limb, with a narrow dark plume rising from the surface in the unmarked view and labeled in the annotated view.',
        caption: 'Voyager 2 photographed a geyser-like eruption of dark material rising nearly eight kilometers from Triton’s surface on August 24, 1989. The same frame is shown twice; the lower panel marks the plume and its drifting cloud.',
        credit: 'NASA/JPL',
        source: 'https://science.nasa.gov/photojournal/tritons-dark-plume/',
      },
    ],
    source: 'https://science.nasa.gov/neptune/moons/triton/',
  },
  mimas: {
    headline: 'Hints of a young ocean',
    paragraphs: [
      'Cassini’s measurements of Mimas’s wobble and libration suggest a young subsurface ocean may exist under its icy shell—surprising for a small, heavily cratered moon dominated by Herschel crater.',
      'If confirmed, Mimas would widen the list of ocean worlds and show that liquid water can hide even in places that look geologically quiet from afar.',
    ],
    images: [
      {
        file: 'saturn/ocean/mimas-herschel.jpg',
        title: 'Mimas and Herschel crater',
        alt: 'Cassini mosaic of Mimas dominated by the large Herschel crater on the right side of the moon.',
        caption: 'Cassini photographed Mimas on February 13, 2010, during its closest flyby. Herschel crater, 130 kilometers across, covers much of the right side of this mosaic.',
        credit: 'NASA/JPL-Caltech/Space Science Institute',
        source: 'https://science.nasa.gov/photojournal/flying-by-the-death-star-moon/',
      },
    ],
    source: 'https://science.nasa.gov/saturn/moons/mimas/',
  },
}
