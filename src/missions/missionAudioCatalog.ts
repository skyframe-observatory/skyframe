export type MissionClip = {
  title: string
  src: string
  video?: boolean
  kind: string
  description: string
  source: string
  credit: string
}

const archive = 'https://www.nasa.gov/historical-sounds/'
const beyond = 'https://www.nasa.gov/sounds-from-beyond/'
const hubble = 'https://science.nasa.gov/mission/hubble/multimedia/sonifications/'
const local = import.meta.env.BASE_URL + 'audio/'
const parade = 'https://www.nasa.gov/missions/chandra/listen-to-this-months-planetary-parade-with-nasas-chandra/'
const goldenGreeting = 'https://science.nasa.gov/resource/sounds-of-mars-hello-from-the-children-of-planet-earth/'

function recording(id: string, title: string, kind: string, description: string, source = archive, credit = 'NASA'): MissionClip {
  return { title, kind, description, src: local + id + '.mp3', source, credit }
}

function sonification(title: string, id: string, description: string, source: string, credit: string): MissionClip {
  return { title, src: local + 'sonify-' + id + '.mp4', video: true, kind: 'Data sonification', description, source, credit }
}

function planetSonification(name: string, description: string) {
  return sonification(name + ' in X-rays', name.toLowerCase(),
    description, parade, 'NASA/Chandra X-ray Center · K. Arcand and SYSTEM Sounds')
}

const saturnEnceladus = recording('enceladus-cassini-link', 'Plasma waves between Saturn and Enceladus',
  'Plasma waves converted to audio',
  'Cassini recorded waves traveling along magnetic field lines between Saturn and Enceladus during its Grand Finale on September 2, 2017.',
  'https://science.nasa.gov/resource/sound-of-saturn-radio-emissions-of-the-planet-and-enceladus/',
  'NASA/JPL-Caltech/University of Iowa')

export const bodyClips: Partial<Record<string, MissionClip[]>> = {
  mercury: [{
    title: 'Solar wind at Mercury', kind: 'Magnetic field data converted to audio', video: true,
    src: local + 'sonify-mercury.mp4',
    description: 'BepiColombo’s magnetometer recorded variations in the magnetic field during its first Mercury flyby on October 1, 2021.',
    source: 'https://www.esa.int/media/sound-of-the-solar-wind-at-mercury', credit: 'ESA/BepiColombo/MPO-MAG/IGEP-IWF-IC-ISAS · ESA Standard Licence',
  }, recording('mercury-bepi-vibrations', 'BepiColombo’s sixth Mercury flyby', 'Spacecraft vibrations converted to audio',
    'The Italian Spring Accelerometer measured how the spacecraft vibrated during the January 8, 2025 flyby. ESA shifted those vibrations into the audible range.',
    'https://www.esa.int/ESA_Multimedia/Videos/2025/01/The_sounds_of_BepiColombo_s_sixth_flight_past_Mercury/',
    'ESA/JAXA/BepiColombo · Italian Spring Accelerometer team')],
  venus: [sonification('Parker Solar Probe hears Venus’s ionosphere', 'venus',
    'NASA turned a natural low-frequency radio signal detected by Parker Solar Probe’s FIELDS instrument during a Venus flyby into audible sound.',
    'https://science.nasa.gov/svs/nasas-parker-solar-probe-discovers-natural-radio-emission-in-venus-atmosphere/',
    'NASA Scientific Visualization Studio · Mark SubbaRao, Glyn Collinson, Joy Ng, and Kathalina Tran')],
  earth: [
    recording('earth-light-rain', 'Light rainfall in Nigeria', 'Field recording',
      'A minute of gentle rainfall recorded in Nigeria.',
      'https://commons.wikimedia.org/wiki/File:Sound_of_light_rainfall.ogg', 'Mijesty · CC BY-SA 4.0 · MP3 encoding'),
    recording('earth-rain-thunder-birds', 'Rain, thunder, and birds', 'Field recording',
      'Birdsong continues through rain and thunder in this two-minute recording.',
      'https://commons.wikimedia.org/wiki/File:Rainthunderandbirds.ogg', 'Ezwa / pdsounds.org · Public domain · MP3 encoding'),
    recording('earth-rain', 'Rain at Devils Postpile', 'Field recording',
      'Rain falling at Devils Postpile National Monument, California.',
      'https://www.nps.gov/subjects/sound/sounds-rain.htm', 'US National Park Service'),
    recording('earth-birdsong', 'Dawn birdsong at Bryce Canyon', 'Field recording',
      'Birds greet the morning in the Amphitheater at Bryce Canyon National Park, Utah.',
      'https://www.nps.gov/subjects/sound/sounds-dawnchorus_bryce.htm', 'Bryce Canyon National Park / US National Park Service'),
    recording('earth-stream', 'A stream in Muir Woods', 'Field recording',
      'Running water recorded at Muir Woods in Golden Gate National Recreation Area, California.',
      'https://www.nps.gov/subjects/sound/sounds-stream.htm', 'US National Park Service'),
    recording('earth-chorus', 'Earth’s magnetospheric chorus', 'Plasma waves converted to audio',
      'The Van Allen Probes recorded plasma waves that produce a chorus of rising tones near Earth.'),
  ],
  moon: [
    recording('apollo-8-christmas', 'Apollo 8 · Christmas Eve broadcast', 'Mission radio recording',
      'The crew sent this Christmas Eve message from lunar orbit on December 24, 1968.'),
    recording('apollo-11-launch', 'Apollo 11 · Liftoff', 'Launch commentary and mission radio',
      'Listen to the Saturn V countdown and launch on July 16, 1969.'),
    recording('lunar-landing', 'Apollo 11 · The Eagle has landed', 'Mission radio recording',
      'Listen to the crew report their touchdown from the lunar surface on July 20, 1969.'),
    recording('apollo-11-first-step', 'Apollo 11 · One small step', 'Lunar surface radio recording',
      'Neil Armstrong speaks as he makes his first step onto the lunar surface.'),
    recording('apollo-12-weather', 'Apollo 12 · All-weather testing', 'Mission radio recording',
      'An exchange between the Apollo 12 crew and Mission Control from NASA’s historical sound archive.'),
    recording('apollo-13-problem', 'Apollo 13 · Houston, we’ve had a problem', 'Mission radio recording',
      'The crew reports a problem to Houston after an oxygen tank exploded on their way to the Moon.'),
    recording('moon-apollo-quake', 'A moonquake recorded by Apollo', 'Seismic data converted to audio',
      'A seismometer placed on the Moon by Apollo astronauts registered this quake. The seismic signal is played at ten times its original speed.',
      'https://science.nasa.gov/solar-system/moon/nasas-apollo-samples-lro-help-scientists-forecast-moonquakes/',
      'Nicholas Schmerr · NASA Science'),
  ],
  sun: [recording('sun', 'The Sun’s vibrations', 'Data sonification',
    'Oscillations measured by SOHO were sped up to frequencies we can hear.',
    'https://www.nasa.gov/solar-system/sounds-of-the-sun/', 'SOHO (ESA/NASA) · A. Kosovichev, Stanford')],
  mars: [
    recording('mars-first', 'First sounds recorded on Mars', 'Microphone recording', 'Perseverance captured this sound after landing in Jezero Crater.', beyond, 'NASA/JPL-Caltech'),
    recording('mars-wind', 'Wind in Jezero Crater', 'Microphone recording', 'Perseverance’s SuperCam microphone picked up the Martian wind on Sol 4.', beyond, 'NASA/JPL-Caltech/LANL/CNES/CNRS/ISAE-SUPAERO'),
    recording('mars-dust-devil', 'A dust devil passes Perseverance', 'Microphone recording', 'The rover’s microphone recorded a dust devil passing directly over it.', beyond, 'NASA/JPL-Caltech'),
    recording('mars-laser', 'Perseverance fires its laser at Máaz', 'Microphone recording',
      'Perseverance’s SuperCam microphone picked up 30 laser strikes on the rock Máaz on March 2, 2021.',
      'https://science.nasa.gov/resource/first-acoustic-recording-of-laser-shots-on-mars/', 'NASA/JPL-Caltech/LANL/CNES/CNRS/ISAE-Supaero'),
    recording('mars-ingenuity', 'Ingenuity’s fourth flight', 'Filtered microphone recording',
      'Perseverance’s microphone recorded Ingenuity on April 30, 2021. NASA filtered the wind to make the helicopter’s rotor sound easier to hear.',
      'https://science.nasa.gov/resource/listen-to-nasas-ingenuity-mars-helicopter-in-flight/', 'NASA/JPL-Caltech/ASU/MSSS/LANL/CNES/CNRS/ISAE-Supaero'),
    recording('marsquake', 'A magnitude 3.3 marsquake', 'Seismic data converted to audio', 'InSight’s seismometer recorded this event on July 25, 2019.', beyond, 'NASA/JPL-Caltech'),
    recording('golden-record-mars', 'Golden Record greeting in Martian air', 'Atmospheric audio simulation',
      'NASA’s Perseverance team simulated how the Voyager Golden Record’s English greeting would sound in the Martian atmosphere.',
      goldenGreeting, 'NASA/JPL-Caltech/Voyager Golden Record'),
  ],
  jupiter: [
    recording('jupiter-lightning', 'Jupiter lightning', 'Radio waves converted to audio',
      'Voyager recorded radio signals associated with lightning in Jupiter’s atmosphere.'),
    recording('jupiter-juno-bow-shock', 'Juno crosses Jupiter’s bow shock', 'Plasma waves converted to audio',
      'Juno’s Waves instrument recorded the transition where the solar wind first meets Jupiter’s magnetosphere.',
      'https://science.nasa.gov/photojournal/data-recorded-as-juno-crossed-jovian-bow-shock/', 'NASA/JPL-Caltech/SwRI/University of Iowa'),
    planetSonification('Jupiter', 'Chandra’s X-ray observations and a Hubble image of Jupiter are mapped to sound.'),
  ],
  io: [recording('io-galileo', 'Galileo crosses Io’s south polar region', 'Plasma waves converted to audio',
    'Galileo’s Plasma Wave System measured intense wave activity as it passed over Io’s south polar region.',
    'https://space.physics.uiowa.edu/plasma-wave/galileo/io/i32-flash.html', 'NASA Galileo / University of Iowa Plasma Wave Investigation')],
  ganymede: [recording('ganymede', 'Juno flies past Ganymede', 'Radio waves converted to audio',
    'Juno’s Waves instrument sampled emissions during the June 7, 2021, flyby.', beyond, 'NASA/JPL-Caltech/SwRI/University of Iowa')],
  europa: [recording('europa', 'Galileo flies past Europa', 'Plasma waves converted to audio',
    'The Galileo team shortened and slowed electric-field measurements around closest approach to make the waves audible.',
    'https://space.physics.uiowa.edu/~wsk/galileo/planetfest/eu.htm', 'University of Iowa / Galileo Plasma Wave Investigation · MP3 version')],
  callisto: [recording('callisto', 'Galileo flies past Callisto', 'Plasma waves converted to audio',
    'The Galileo team translated samples of the bursts it measured in the electric field during the Callisto flyby into sound.',
    'https://space.physics.uiowa.edu/~wsk/galileo/planetfest/ca.htm', 'University of Iowa / Galileo Plasma Wave Investigation · MP3 version')],
  saturn: [
    recording('saturn-radio', 'Saturn radio emissions', 'Radio waves converted to audio',
      'Cassini recorded Saturn’s radio emissions, which were shifted into the audible range.'),
    recording('saturn-lightning', 'Cassini listens to Saturn’s lightning', 'Radio waves converted to audio',
      'Cassini recorded radio bursts from a Saturn storm on January 23–24, 2006. This clip compresses about two hours of observations.',
      'https://science.nasa.gov/resource/lightning-sounds-from-saturn-2/', 'NASA/JPL/University of Iowa'),
    saturnEnceladus,
    planetSonification('Saturn', 'Chandra’s X-rays and Cassini’s optical view show the disk and rings as the sonification scans the image.'),
  ],
  uranus: [
    recording('uranus-voyager', 'Voyager 2 at Uranus', 'Electric-field waveform played as audio',
      'Voyager 2’s Plasma Wave Spectrometer recorded this sample on January 24, 1986 at 18:23:59 spacecraft event time during the Uranus encounter.',
      'https://space.physics.uiowa.edu/plasma-wave/voyager/data/VGPW_2001/EXTRAS/HTML/URANUS_ENCOUNTER/V2P3_014/V2P3_2684822.HTM',
      'NASA Voyager 2 / University of Iowa Plasma Wave Investigation'),
    planetSonification('Uranus', 'Chandra’s X-ray data and an image of Uranus are translated into sound.'),
  ],
  neptune: [recording('neptune-voyager', 'Voyager 2 flies past Neptune', 'Electric-field waveform played as audio',
    'Voyager 2’s Plasma Wave Spectrometer recorded this sample on August 25, 1989 at 02:52:47 spacecraft event time during the Neptune encounter.',
    'https://space.physics.uiowa.edu/plasma-wave/voyager/data/VGPW_2001/EXTRAS/HTML/NEPTUNE_ENCOUNTER/V2P4_012/V2P4_1138858.HTM',
    'NASA Voyager 2 / University of Iowa Plasma Wave Investigation')],
  triton: [recording('triton-voyager', 'Voyager 2 just after the Triton flyby', 'Electric-field waveform played as audio',
    'Voyager 2’s Plasma Wave Spectrometer sampled the electric field near Triton at 09:23:59 spacecraft event time on August 25, 1989, about ten minutes after closest approach.',
    'https://space.physics.uiowa.edu/plasma-wave/voyager/data/VGPW_2001/EXTRAS/HTML/NEPTUNE_ENCOUNTER/V2P4_015/V2P4_1139707.HTM',
    'NASA Voyager 2 / University of Iowa Plasma Wave Investigation')],
  pluto: [recording('pluto-rex-atmosphere', 'Pluto’s atmosphere from New Horizons', 'SkyFrame sonification of REX data',
    'Two tones trace the July 14, 2015 radio occultation profile from 115 km to 1 km above Pluto. One rises with pressure on a logarithmic scale, and the other follows temperature.',
    'https://pdssbn.astro.umd.edu/holdings/nh-p_psa-lorri_alice_rex-5-atmos-v2.0/data/rexatmos/',
    'NASA New Horizons REX / NASA Planetary Data System · Sonification by SkyFrame Observatory')],
  titan: [
    recording('titan-descent', 'Huygens descends through Titan’s haze', 'Reconstructed microphone recording',
      'ESA combined samples recorded by Huygens at different points in its descent through Titan’s atmosphere.',
      'https://science.nasa.gov/resource/speeding-through-titans-haze/', 'ESA/NASA/JPL/University of Arizona'),
    recording('titan-radar', 'Huygens radar echoes from Titan', 'Radar returns converted to audio',
      'Huygens measured these radar echoes bouncing off the surface during the last few kilometres of descent.',
      'https://science.nasa.gov/resource/radar-echoes-from-titans-surface/', 'ESA/NASA/JPL/University of Arizona'),
  ],
  enceladus: [
    recording('enceladus', 'Cassini at Enceladus', 'Plasma waves converted to audio',
      'Cassini recorded electric-field signals near Enceladus that were converted to audible frequencies.'),
    saturnEnceladus,
  ],
}

export const goldenRecordClips = [
  recording('golden-record-greetings', 'Greetings in all 55 languages', 'Golden Record · Complete greeting sequence',
    'Hear the full sequence of spoken greetings selected for the Golden Record in 1977.',
    'https://commons.wikimedia.org/wiki/File:Voyager_Golden_Record_-_Greetings_In_55_Languages.mp3',
    'NASA/JPL · Wikimedia Commons archive copy'),
  recording('golden-record-english', 'Hello from the children of planet Earth', 'Golden Record · English greeting',
    'This spoken greeting is one of 55 languages included on the records carried by both Voyagers.',
    goldenGreeting, 'NASA/JPL-Caltech/Voyager Golden Record'),
]

export const shuttleClips: Partial<Record<string, MissionClip[]>> = {
  'STS-131': [recording('shuttle-131', 'STS-131 · Discovery lifts off', 'Launch recording', 'NASA’s recording of the STS-131 liftoff.')],
  'STS-135': [recording('shuttle-135', 'STS-135 · Atlantis’s final countdown', 'Launch recording', 'Listen to the countdown for the final Shuttle launch.')],
}

const pillars = sonification('Pillars of Creation', 'pillars',
  'A left-to-right scan translates optical and X-ray data into sound. Higher positions in the image produce higher pitches.',
  hubble, 'NASA/CXC/SAO, NASA/STScI · K. Arcand, M. Russo, A. Santaguida')
const v838 = sonification('V838 Monocerotis', 'v838',
  'The changing light echo around this star is translated into sound.', hubble, 'NASA, ESA, STScI · NASA sonification')
const quintet = sonification('Stephan’s Quintet', 'stephans-quintet',
  'The composite sonification combines Webb, Chandra, and Spitzer observations of the galaxy group.',
  'https://science.nasa.gov/asset/webb/stephans-quintet-sonifications/', 'NASA/CXC/SAO, NASA/JPL-Caltech, ESA/CSA/STScI · K. Arcand and SYSTEM Sounds')
const cliffs = sonification('Cosmic Cliffs', 'cosmic-cliffs',
  'The composite featured by NASA Marshall scans Webb infrared and Chandra X-ray data from left to right. Brighter features are louder.',
  'https://chandra.harvard.edu/photo/2026/sonify12/animations.html',
  'NASA/CXC/SAO/K. Arcand and SYSTEM Sounds (M. Russo, A. Santaguida)')

const keplerCredit = 'NASA Ames / Kepler Science Office / STScI MAST · Sonification by SkyFrame Observatory'
const keplerTransits: Record<string, MissionClip> = {
  'kepler-7': recording('kepler-7-transits', 'Kepler-7 b transits', 'Light curve converted to audio',
    'One tone follows 89 days of Kepler-7’s brightness from late 2009. The pitch drops each time Kepler-7 b crosses the star.',
    'https://archive.stsci.edu/pub/kepler/lightcurves/0057/005780885/', keplerCredit),
  'kepler-11': recording('kepler-11-transits', 'Kepler-11 transits', 'Light curve converted to audio',
    'One tone follows 89 days of Kepler-11’s brightness from late 2009. Dips in pitch mark planets crossing the star.',
    'https://archive.stsci.edu/pub/kepler/lightcurves/0065/006541920/', keplerCredit),
  'kepler-12': recording('kepler-12-transits', 'Kepler-12 b transits', 'Light curve converted to audio',
    'One tone follows 89 days of Kepler-12’s brightness from late 2009. The pitch drops each time Kepler-12 b crosses the star.',
    'https://archive.stsci.edu/pub/kepler/lightcurves/0118/011804465/', keplerCredit),
}

export function imageClips(title: string): MissionClip[] | undefined {
  const name = title.toLowerCase()
  if (Object.hasOwn(keplerTransits, name)) return [keplerTransits[name]]
  if (name === 'cosmic cliffs') return [cliffs]
  if (name.includes('pillars of creation')) return [pillars]
  if (/v838\b/.test(name)) return [v838]
  if (/stephan.s quintet/.test(name)) return [quintet]
}
