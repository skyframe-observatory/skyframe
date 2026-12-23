import type { GiantPlanetFlight } from '../giantPlanetTracks'
import { galileoProbeEntry } from './jupiterPhotos'

const exploration = 'https://science.nasa.gov/jupiter/exploration/'
const juno = 'https://science.nasa.gov/mission/juno/'
const clipper = 'https://science.nasa.gov/mission/europa-clipper/'
const clipperEarthFlyby = 'https://www.nasa.gov/missions/europa-clipper/nasas-europa-clipper-snaps-earth-images-on-way-to-jupiters-icy-moon/'
const juice = 'https://www.esa.int/missions/about-us/directorates/science/juice'
const horizons = 'https://science.nasa.gov/mission/new-horizons/'
const ulysses = 'https://science.nasa.gov/mission/ulysses/'

export type JupiterMissionImage = {
  id: string
  file: string
  title: string
  alt: string
  caption: string
  credit: string
  source: string
  moons?: ('io' | 'europa' | 'ganymede' | 'callisto')[]
}

export type JupiterMission = {
  id: string
  name: string
  year: number
  agency: string
  kind: 'Orbit and flyby' | 'Atmospheric entry' | 'En route'
  description: string
  source: string
  facts: { label: string; value: string; source?: string }[]
  images?: JupiterMissionImage[]
  flight?: Omit<GiantPlanetFlight, 'name'>
}

export const jupiterMissions: JupiterMission[] = [
  {
    id: 'pioneer-10', name: 'Pioneer 10', year: 1973, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'pioneer-10', label: 'December 1973 encounter', kind: 'flyby' },
    description: 'The first spacecraft to visit the outer planets. After Jupiter it continued on a path that leaves the solar system, and it sent its last signal in January 2003.',
    source: exploration,
    facts: [{ label: 'Closest approach', value: 'Dec. 4, 1973', source: exploration }],
    images: [{ id: 'pioneer-10-jupiter', file: 'jupiter/pioneer-10-jupiter.webp',
      title: 'Pioneer 10 at Jupiter', alt: 'Jupiter in an early Pioneer 10 mission image',
      caption: 'Pioneer 10 made the first spacecraft flyby of Jupiter in December 1973.',
      credit: 'NASA', source: 'https://science.nasa.gov/resource/pioneer-10-at-jupiter/' }],
  },
  {
    id: 'pioneer-11', name: 'Pioneer 11', year: 1974, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'pioneer-11', label: 'December 1974 encounter', kind: 'flyby' },
    description: 'Flew even closer to Jupiter than Pioneer 10, then continued to Saturn. It also carries a plaque for any beings that might find it.',
    source: exploration,
    facts: [{ label: 'Jupiter flyby', value: '1974, on the way to Saturn', source: exploration }],
    images: [{ id: 'pioneer-11-jupiter', file: 'jupiter/pioneer-11-jupiter.webp',
      title: 'Pioneer 11’s Jupiter', alt: 'Jupiter as imaged by Pioneer 11',
      caption: 'Pioneer 11’s high-latitude pass revealed Jupiter from a new angle before its flight to Saturn.',
      credit: 'NASA', source: 'https://science.nasa.gov/resource/pioneer-11s-jupiter/' }],
  },
  {
    id: 'voyager-1', name: 'Voyager 1', year: 1979, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'voyager-1', label: 'Archived flyby', kind: 'flyby' },
    description: 'Flew by Jupiter in March 1979, discovered a thin ring and two new moons, and found active volcanoes on Io before continuing to Saturn and interstellar space.',
    source: exploration,
    facts: [{ label: 'Jupiter flyby', value: 'March 1979', source: exploration }],
    images: [
      {
        id: 'pia01509', file: 'planet-gallery/pia01509.webp',
        title: 'Jupiter and the Great Red Spot',
        alt: 'Jupiter’s full disk, dominated by the Great Red Spot and the cloud bands around it.',
        caption: 'Voyager 1 took this picture on Jan. 9, 1979, from 34 million miles, still weeks before its March 5 closest approach. The cameras already showed detail inside the Great Red Spot that is not visible from Earth.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/jupiter-full-disk-with-great-red-spot/',
      },
      {
        id: 'pia00023', file: 'jupiter/pia00023.webp',
        title: 'Io from Voyager 1',
        alt: 'Io’s full disk, with a donut-shaped volcanic feature near the center.',
        caption: 'Voyager 1 assembled this view on March 4, 1979, from about 862,000 kilometers. The circular feature near the center is a known erupting volcano.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/io-full-disk/',
        moons: ['io'],
      },
    ],
  },
  {
    id: 'voyager-2', name: 'Voyager 2', year: 1979, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'voyager-2', label: 'Archived flyby', kind: 'flyby' },
    description: 'Began transmitting Jupiter images on April 24, 1979, and made close passes of the large moons, with particular interest in Europa and Io.',
    source: exploration,
    facts: [{ label: 'Imaging began', value: 'April 24, 1979', source: exploration }],
    images: [
      {
        id: 'jupiter-voyager-storms', file: 'planet-gallery/jupiter-voyager-storms.webp',
        title: 'Storms around the Great Red Spot',
        alt: 'Jupiter cloud bands and the Great Red Spot, with a white oval to the south.',
        caption: 'Voyager 2 photographed the region from the equator to the southern polar latitudes on July 3, 1979, from 6 million kilometers.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/jupiters-violent-storms/',
      },
    ],
  },
  {
    id: 'ulysses', name: 'Ulysses', year: 1992, agency: 'ESA / NASA', kind: 'Orbit and flyby',
    flight: { id: 'ulysses', label: 'February 1992 Jupiter gravity assist', kind: 'flyby' },
    description: 'A joint ESA and NASA solar mission. It used Jupiter’s gravity to leave the ecliptic and survey the space above and below the Sun’s poles.',
    source: ulysses,
    facts: [{ label: 'Jupiter flyby', value: 'Feb. 8, 1992, within about 235,000 miles', source: ulysses }],
  },
  {
    id: 'galileo', name: 'Galileo', year: 1995, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'galileo', label: 'December 1995 Jupiter arrival', kind: 'flyby' },
    description: 'An orbiter and an atmospheric probe. Launched from Space Shuttle Atlantis on Oct. 18, 1989, it orbited Jupiter for almost eight years and made close passes by all four large moons. The probe went into Jupiter’s atmosphere. The orbiter was deliberately destroyed in that atmosphere on Sept. 21, 2003.',
    source: exploration,
    facts: [
      { label: 'Launch', value: 'Oct. 18, 1989, from Space Shuttle Atlantis', source: exploration },
      { label: 'End of mission', value: 'Sept. 21, 2003, a planned plunge into Jupiter', source: exploration },
    ],
    images: [
      {
        id: 'pia00703', file: 'jupiter/pia00703.webp',
        title: 'Two volcanic plumes on Io',
        alt: 'Io with a blue plume on the limb and the shadow of another plume near the day-night boundary.',
        caption: 'Galileo’s camera caught two plumes during its ninth orbit. The plume over Pillan Patera is 140 kilometers high. Prometheus, near the terminator, is 75 kilometers high, and its shadow falls to the right of the vent.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/active-volcanic-plumes-on-io/',
        moons: ['io'],
      },
      {
        id: 'pia00715', file: 'jupiter/pia00715.webp',
        title: 'Io in natural and enhanced color',
        alt: 'Three pairs of Io views, each shown in natural color and in enhanced color.',
        caption: 'Galileo took these views in late June 1996. Together they show about 75 percent of Io. The top row is natural color. The bottom row uses near-infrared, green, and violet filters to separate red volcanic deposits, sulfur dioxide frost, and dark lava flows.',
        credit: 'NASA / JPL / USGS',
        source: 'https://science.nasa.gov/photojournal/full-disk-views-of-io-natural-and-enhanced-color/',
        moons: ['io'],
      },
      {
        id: 'pia00502', file: 'jupiter/pia00502.webp',
        title: 'Europa in natural and false color',
        alt: 'Two views of Europa’s trailing hemisphere, one in natural color and one in false color.',
        caption: 'Galileo took these views on Sept. 7, 1996, from 677,000 kilometers. The left image is approximate natural color. The right image combines violet, green, and infrared to show fractures, the young crater Pwyll, and differences in the ice.',
        credit: 'NASA / JPL / DLR',
        source: 'https://science.nasa.gov/photojournal/pj-natural-and-false-color-views-of-europa/',
        moons: ['europa'],
      },
      {
        id: 'pia00716', file: 'jupiter/pia00716.webp',
        title: 'Ganymede in natural color',
        alt: 'Ganymede’s disk, with dark cratered regions, lighter grooved terrain, and bright impact spots.',
        caption: 'Galileo took the frames for this natural-color view during its first Ganymede encounter, beginning at 8:46 UT on June 26, 1996. The finest details are about 13.4 kilometers across. Dark areas are older cratered terrain, and light areas are younger grooved terrain.',
        credit: 'NASA / JPL',
        source: 'https://science.nasa.gov/photojournal/ganymede-color-global/',
        moons: ['ganymede'],
      },
      {
        id: 'pia03456', file: 'jupiter/callisto.webp',
        title: 'Global Callisto in color',
        alt: 'Callisto’s full disk, a dark cratered surface crossed by bright impact scars.',
        caption: 'Galileo took the only complete global color image of Callisto in May 2001. Brighter areas are mainly ice, and darker areas are highly eroded, ice-poor material.',
        credit: 'NASA / JPL / DLR',
        source: 'https://photojournal.jpl.nasa.gov/catalog/PIA03456',
        moons: ['callisto'],
      },
      {
        id: 'jupiter-galileo-south', file: 'planet-gallery/jupiter-galileo-south.webp',
        title: 'Southern clouds and polar haze',
        alt: 'Two mosaics of Jupiter’s southern hemisphere, one in approximate true color and one in false color.',
        caption: 'Galileo’s Solid State Imaging system took these mosaics on May 7, 1997, from 1.2 million kilometers. The left mosaic is approximately true color. The right uses near-infrared filters to show cloud height.',
        credit: 'NASA / JPL-Caltech',
        source: 'https://science.nasa.gov/photojournal/clouds-and-hazes-of-jupiters-southern-hemisphere/',
      },
    ],
  },
  {
    id: 'cassini', name: 'Cassini', year: 2000, agency: 'NASA / ESA / ASI', kind: 'Orbit and flyby',
    flight: { id: 'cassini', label: 'Archived flyby', kind: 'flyby' },
    description: 'Spent about six months, from October 2000 to March 2001, observing Jupiter on the way to Saturn and returned about 26,000 images.',
    source: exploration,
    facts: [{ label: 'Closest approach', value: 'Dec. 30, 2000, about 6 million miles from the cloud tops', source: exploration }],
    images: [
      {
        id: 'pia04866', file: 'planet-gallery/pia04866.webp',
        title: 'Cassini’s Jupiter portrait',
        alt: 'A true-color mosaic of Jupiter’s full disk, with cloud belts and the Great Red Spot.',
        caption: 'Cassini’s narrow-angle camera took the 27 frames for this true-color mosaic on Dec. 29, 2000, from about 10 million kilometers. The smallest visible features are about 60 kilometers across.',
        credit: 'NASA / JPL / Space Science Institute',
        source: 'https://science.nasa.gov/photojournal/cassini-jupiter-portrait/',
      },
    ],
  },
  {
    id: 'new-horizons', name: 'New Horizons', year: 2007, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'new-horizons', label: 'Archived flyby', kind: 'flyby' },
    description: 'Flew by Jupiter for a gravity assist on the way to Pluto and returned pictures of Io, Europa, and Ganymede.',
    source: horizons,
    facts: [{ label: 'Jupiter gravity assist', value: 'Feb. 28, 2007', source: horizons }],
    images: [
      {
        id: 'pia09243', file: 'planet-gallery/pia09243.webp',
        title: 'Jupiter from the approach',
        alt: 'Jupiter’s full disk, with the Great Red Spot and the Little Red Spot.',
        caption: 'New Horizons’ Long Range Reconnaissance Imager took this 2-by-2 mosaic on Feb. 10, 2007, from 29 million kilometers. The Great Red Spot and the Little Red Spot are both visible. Features as small as 290 kilometers can be seen.',
        credit: 'LORRI team, Johns Hopkins University Applied Physics Laboratory',
        source: 'https://science.nasa.gov/photojournal/full-jupiter-mosaic/',
      },
    ],
  },
  {
    id: 'juno', name: 'Juno', year: 2016, agency: 'NASA', kind: 'Orbit and flyby',
    flight: { id: 'juno', label: 'Archived orbit', kind: 'orbit' },
    description: 'Entered orbit on July 4, 2016 to study Jupiter’s origin, interior, atmosphere, and magnetic field. It has also made close passes of the large moons, including Io, Europa, and Ganymede.',
    source: exploration,
    facts: [{ label: 'Orbit insertion', value: 'July 4, 2016', source: exploration }],
    images: [
      {
        id: 'juno-southern-bands', file: 'jupiter/juno-southern-bands.webp',
        title: 'Past the Great Red Spot', alt: 'A wide JunoCam view of Jupiter’s southern bands',
        caption: 'JunoCam took this view during the seventh close pass on July 11, 2017 UTC as Juno moved south and the Great Red Spot slipped out of view.',
        credit: 'NASA / JPL-Caltech / SwRI / MSSS / Gerald Eichstädt / Seán Doran',
        source: 'https://science.nasa.gov/svs/jupiter-a-new-point-of-view-101/',
      },
      {
        id: 'jupiter-juno-north', file: 'planet-gallery/jupiter-juno-north.webp',
        title: 'Closing in on the north pole',
        alt: 'Jupiter’s north polar region, mottled with rotating storms.',
        caption: 'JunoCam took this view on Aug. 27, 2016, about two hours before closest approach, from 120,000 miles from Jupiter’s center.',
        credit: 'NASA / JPL-Caltech / SwRI / MSSS',
        source: 'https://science.nasa.gov/photojournal/closing-in-on-jupiters-north-pole/',
      },
      {
        id: 'pia26484', file: 'jupiter/io.webp',
        title: 'Io’s north polar region',
        alt: 'Io’s north polar plains, with sharp mountain peaks, bright frost, and dark lava flows.',
        caption: 'JunoCam imaged Io’s north polar region on Dec. 30, 2023, during Juno’s 57th close pass of Jupiter, at 1.1 miles per pixel.',
        credit: 'Image data: NASA/JPL-Caltech/SwRI/MSSS. Image processing by Gerald Eichstädt.',
        source: 'https://science.nasa.gov/photojournal/juno-captures-north-polar-region-of-io/',
        moons: ['io'],
      },
      {
        id: 'pia25330', file: 'jupiter/europa.webp',
        title: 'Europa from Juno’s close flyby',
        alt: 'A long strip of Europa’s icy surface, with ridges and a pit near the day-night boundary.',
        caption: 'JunoCam took this swath on Sept. 29, 2022. At closest approach Juno was about 219 miles from the surface. The view covers 155 miles from top to bottom.',
        credit: 'NASA / JPL-Caltech / SwRI / MSSS',
        source: 'https://science.nasa.gov/photojournal/first-image-of-europa-from-junos-close-flyby/',
        moons: ['europa'],
      },
      {
        id: 'pia24681', file: 'jupiter/ganymede.webp',
        title: 'Ganymede from 645 miles',
        alt: 'A close green-filter view of Ganymede’s cratered surface.',
        caption: 'JunoCam took this green-filter view on June 7, 2021. At closest approach Juno was within 645 miles of the surface. NASA published it as a preliminary product.',
        credit: 'NASA / JPL-Caltech / SwRI / MSSS',
        source: 'https://photojournal.jpl.nasa.gov/catalog/PIA24681',
        moons: ['ganymede'],
      },
    ],
  },
  {
    id: 'galileo-probe', name: 'Galileo atmospheric probe', year: 1995, agency: 'NASA', kind: 'Atmospheric entry',
    description: 'Galileo released the probe in July 1995. The probe entered Jupiter’s atmosphere in December, relaying measurements to the orbiter as it descended.',
    source: galileoProbeEntry.source,
    facts: [
      { label: 'Atmospheric entry', value: 'Dec. 7, 1995 at 22:04:44 UTC', source: galileoProbeEntry.source },
      { label: 'Documented entry point', value: '6.5° N, 4.4° W', source: galileoProbeEntry.source },
    ],
    images: [{
      id: 'galileo-probe-hubble', file: 'jupiter/galileo-probe-hubble.webp',
      title: 'Hubble studies the predicted entry site', alt: 'Hubble images of Jupiter and four views of clouds passing the predicted entry point',
      caption: 'Hubble watched clouds drift across the predicted entry location before the probe arrived. The white dot marks the predicted site in each close-up.',
      credit: 'Reta Beebe (New Mexico State University) and NASA',
      source: 'https://science.nasa.gov/asset/hubble/hubble-views-the-galileo-probe-entry-site-on-jupiter/',
    }],
  },
  {
    id: 'juice', name: 'JUICE', year: 2023, agency: 'ESA', kind: 'En route',
    description: 'ESA’s Jupiter Icy Moons Explorer is traveling to Jupiter to study the icy moons’ oceans and geology, with a focus on Ganymede, Callisto, and Europa.',
    source: juice,
    facts: [
      { label: 'Launch', value: 'April 14, 2023, on an Ariane 5 from Europe’s Spaceport in French Guiana', source: juice },
      { label: 'Jupiter arrival', value: 'July 2031', source: juice },
    ],
  },
  {
    id: 'europa-clipper', name: 'Europa Clipper', year: 2024, agency: 'NASA', kind: 'En route',
    description: 'Launched on Oct. 14, 2024, and will reach Jupiter in 2030. Dozens of flybys will measure ice thickness, ocean composition, and geology to ask whether places below Europa’s ice could support life.',
    source: clipper,
    facts: [
      { label: 'Launch', value: 'Oct. 14, 2024', source: exploration },
      { label: 'Earth gravity assist', value: 'Dec. 3, 2026', source: clipperEarthFlyby },
      { label: 'Jupiter arrival', value: '2030', source: exploration },
      { label: 'Science focus', value: 'Ice shell, ocean chemistry, and geology for habitability', source: clipper },
    ],
    images: [
      { id: 'pia26822', file: 'jupiter/clipper-captures-crescent-earth.webp',
        title: 'Crescent Earth from Europa Clipper', alt: 'A thin, bright crescent Earth against dark space',
        caption: 'After the December 2026 Earth gravity assist, a star tracker looked back and captured Earth’s sunlit limb.',
        credit: 'NASA / JPL-Caltech', moons: ['europa'],
        source: 'https://science.nasa.gov/photojournal/nasas-europa-clipper-captures-crescent-earth/' },
      { id: 'pia26821', file: 'jupiter/clipper-captures-earth-in-infrared-during-flyby.webp',
        title: 'Earth in thermal infrared', alt: 'Earth seen by Europa Clipper’s thermal infrared instrument',
        caption: 'The E-THEMIS instrument observed Earth during the flyby. At Europa, it will measure surface temperatures and look for unusual warm areas.',
        credit: 'NASA / JPL-Caltech / ASU', moons: ['europa'],
        source: 'https://science.nasa.gov/photojournal/nasas-europa-clipper-captures-earth-in-infrared-during-flyby/' },
      { id: 'pia26438', file: 'jupiter/ocean/europa-interior.jpg',
        title: 'Europa’s mysterious interior', alt: 'Cutaway artist concept of Europa’s ice, ocean, and rocky interior',
        caption: 'Artist’s concept of the ice shell, global saltwater ocean, and possible seafloor vents Clipper is designed to investigate.',
        credit: 'NASA / JPL-Caltech', moons: ['europa'],
        source: 'https://science.nasa.gov/photojournal/europas-mysterious-interior-artists-concept-3/' },
    ],
  },
]

export const galileanMoonImages = {
  io: {
    title: 'North polar region',
    alt: 'Io’s north polar plains, with sharp mountain peaks, bright frost, and dark lava flows.',
    caption: 'JunoCam imaged the north polar region on Dec. 30, 2023, during Juno’s 57th close pass of Jupiter, at 1.1 miles per pixel. The low Sun shows mountain blocks and bright deposits that may be sulfur dioxide frost. The darker flows in Lei-Kung Fluctus are among the most active.',
    credit: 'Image data: NASA/JPL-Caltech/SwRI/MSSS. Image processing by Gerald Eichstädt.',
    source: 'https://science.nasa.gov/photojournal/juno-captures-north-polar-region-of-io/',
  },
  europa: {
    title: 'First image from Juno’s close flyby',
    alt: 'A long strip of Europa’s icy surface, with ridges, troughs, and a pit near the day-night boundary.',
    caption: 'JunoCam took this swath north of the equator on Sept. 29, 2022. At closest approach Juno was about 219 miles from the surface. The view covers 155 miles from top to bottom, at about 0.6 miles per pixel.',
    credit: 'NASA / JPL-Caltech / SwRI / MSSS',
    source: 'https://science.nasa.gov/photojournal/first-image-of-europa-from-junos-close-flyby/',
  },
  ganymede: {
    title: 'Juno’s Ganymede close-up',
    alt: 'A close view of Ganymede’s cratered surface through JunoCam’s green filter.',
    caption: 'JunoCam took this green-filter view on June 7, 2021. At closest approach Juno was within 645 miles of the surface. NASA published it as a preliminary product, before the red and blue filters were aligned.',
    credit: 'NASA / JPL-Caltech / SwRI / MSSS',
    source: 'https://photojournal.jpl.nasa.gov/catalog/PIA24681',
  },
  callisto: {
    title: 'Global Callisto in color',
    alt: 'Callisto’s full disk, a dark cratered surface crossed by bright impact scars.',
    caption: 'Galileo took the only complete global color image of Callisto in May 2001. Brighter areas are mainly ice, and darker areas are highly eroded, ice-poor material.',
    credit: 'NASA / JPL / DLR',
    source: 'https://photojournal.jpl.nasa.gov/catalog/PIA03456',
  },
} as const

export const jupiterElementsSource = 'https://ssd.jpl.nasa.gov/sats/elem/'
export const jupiterPhysicalSource = 'https://ssd.jpl.nasa.gov/sats/phys_par/'
