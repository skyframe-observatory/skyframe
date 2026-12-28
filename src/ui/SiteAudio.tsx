import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

const audioRoot = import.meta.env.BASE_URL + "audio/";
const tracks: { id: string; title: string; source?: string }[] = [
  { id: "orbital-drift", title: "Orbital Drift" },
  { id: "distant-light", title: "Distant Light" },
  {
    id: "aurora",
    title: "Aurora",
    source: "https://www.scottbuckley.com.au/library/aurora/",
  },
  {
    id: "hiraeth",
    title: "Hiraeth",
    source: "https://www.scottbuckley.com.au/library/hiraeth/",
  },
  {
    id: "signal-to-noise",
    title: "Signal to Noise",
    source: "https://www.scottbuckley.com.au/library/signal-to-noise/",
  },
  {
    id: "time-and-space",
    title: "Time and Space",
    source: "https://www.scottbuckley.com.au/library/time-and-space/",
  },
  { id: "Interstellar-theme", title: "Interstellar Theme" },
];

const missionSignals = {
  roman: {
    from: 530,
    to: 940,
    carrier: 2_200,
    duration: 0.19,
    staticLevel: 0.2,
    wave: "sine",
  },
  hubble: {
    from: 880,
    to: 520,
    carrier: 1_500,
    duration: 0.14,
    staticLevel: 0.28,
    wave: "triangle",
  },
  webb: {
    from: 420,
    to: 840,
    carrier: 1_050,
    duration: 0.25,
    staticLevel: 0.15,
    wave: "sine",
  },
  chandra: {
    from: 770,
    to: 1_350,
    carrier: 3_200,
    duration: 0.11,
    staticLevel: 0.27,
    wave: "triangle",
  },
  euclid: {
    from: 620,
    to: 820,
    carrier: 2_800,
    duration: 0.21,
    staticLevel: 0.17,
    wave: "sine",
  },
  tess: {
    from: 920,
    to: 1_160,
    carrier: 2_550,
    duration: 0.13,
    staticLevel: 0.21,
    wave: "sine",
  },
  spitzer: {
    from: 480,
    to: 760,
    carrier: 1_280,
    duration: 0.23,
    staticLevel: 0.18,
    wave: "sine",
  },
  gaia: {
    from: 640,
    to: 980,
    carrier: 1_860,
    duration: 0.18,
    staticLevel: 0.16,
    wave: "sine",
  },
  kepler: {
    from: 520,
    to: 780,
    carrier: 1_620,
    duration: 0.2,
    staticLevel: 0.18,
    wave: "sine",
  },
  iss: {
    from: 610,
    to: 360,
    carrier: 1_800,
    duration: 0.22,
    staticLevel: 0.45,
    wave: "triangle",
  },
  shuttle: {
    from: 350,
    to: 540,
    carrier: 1_250,
    duration: 0.25,
    staticLevel: 0.43,
    wave: "triangle",
  },
  "voyager-1": {
    from: 470,
    to: 310,
    carrier: 950,
    duration: 0.29,
    staticLevel: 0.36,
    wave: "sine",
  },
  "voyager-2": {
    from: 510,
    to: 690,
    carrier: 1_450,
    duration: 0.27,
    staticLevel: 0.31,
    wave: "sine",
  },
  roadster: {
    from: 290,
    to: 760,
    carrier: 2_400,
    duration: 0.17,
    staticLevel: 0.24,
    wave: "triangle",
  },
  parker: {
    from: 360,
    to: 1_050,
    carrier: 3_000,
    duration: 0.15,
    staticLevel: 0.33,
    wave: "triangle",
  },
  "solar-orbiter": {
    from: 700,
    to: 480,
    carrier: 1_900,
    duration: 0.23,
    staticLevel: 0.22,
    wave: "sine",
  },
} as const;

function useVolume(name: string, fallback: number) {
  const key = "skyframe-audio-" + name;
  const [level, setLevel] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      const value = saved === null ? fallback : Number(saved);
      return Number.isFinite(value) && value >= 0 && value <= 1
        ? value
        : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, String(level));
    } catch {
      /* storage can be disabled */
    }
  }, [key, level]);
  return [level, setLevel] as const;
}

type Channel = ReturnType<typeof useVolume>;
type AudioSettings = {
  music: Channel;
  effects: Channel;
  mission: Channel;
  muted: boolean;
  toggleMute: () => void;
  click: () => void;
  missionSignal: (id: keyof typeof missionSignals) => void;
  startMission: (media: HTMLMediaElement) => void;
  stopMission: (media: HTMLMediaElement) => void;
  releaseMission: (media: HTMLMediaElement) => void;
  changeEmbeddedVideoCount: (update: (count: number) => number) => void;
  track: string;
  playing: boolean;
  toggleMusic: () => void;
  selectTrack: (id: string) => void;
  musicError: boolean;
  musicPlayer: RefObject<HTMLAudioElement | null>;
};

const AudioContextValue = createContext<AudioSettings | null>(null);

export function useSiteAudio() {
  const audio = useContext(AudioContextValue);
  if (!audio) throw new Error("Audio controls require SiteAudioProvider");
  return audio;
}

export function SiteAudioProvider({ children }: { children: ReactNode }) {
  const music = useVolume("music", 0.12);
  const effects = useVolume("effects", 0.12);
  const mission = useVolume("mission", 0.24);
  const [track, setTrack] = useState(tracks[0].id);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [embeddedVideoCount, changeEmbeddedVideoCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const muteState = useRef(false);
  const wantsMusic = useRef(true);
  const player = useRef<HTMLAudioElement>(null);
  const activeMission = useRef<HTMLMediaElement | null>(null);
  const context = useRef<AudioContext | null>(null);
  const output = useRef<GainNode | null>(null);
  const mediaNodes = useRef(
    new WeakMap<
      HTMLMediaElement,
      { source: MediaElementAudioSourceNode; gain: GainNode }
    >(),
  );
  const lastClick = useRef(-Infinity);

  function getContext() {
    if (!window.AudioContext) return null;
    try {
      if (!context.current) {
        const audio = new AudioContext();
        const gain = audio.createGain();
        gain.gain.value = muteState.current ? 0 : 1;
        gain.connect(audio.destination);
        context.current = audio;
        output.current = gain;
      }
      return context.current;
    } catch {
      return null;
    }
  }

  function setMediaVolume(media: HTMLMediaElement, level: number) {
    const nodes = mediaNodes.current.get(media);
    if (nodes) nodes.gain.gain.value = level;
    else {
      media.volume = level;
      media.muted = muteState.current || level === 0;
    }
  }

  function prepareMedia(media: HTMLMediaElement, level: number) {
    // A gain node keeps the site slider effective on phones that reserve media volume for hardware controls.
    if (
      new URL(media.currentSrc || media.src, window.location.href).origin ===
      window.location.origin
    ) {
      const audio = getContext();
      if (audio && output.current) {
        if (!mediaNodes.current.has(media)) {
          const source = audio.createMediaElementSource(media);
          const gain = audio.createGain();
          source.connect(gain).connect(output.current);
          mediaNodes.current.set(media, { source, gain });
          media.volume = 1;
          media.muted = false;
        }
        if (audio.state !== "running") void audio.resume().catch(() => {});
      }
    }
    setMediaVolume(media, level);
  }

  function musicLevel() {
    return activeMission.current || embeddedVideoCount > 0 ? 0 : music[0];
  }

  function updateMusicVolume() {
    if (player.current) setMediaVolume(player.current, musicLevel());
  }

  function toggleMute() {
    muteState.current = !muteState.current;
    if (output.current) output.current.gain.value = muteState.current ? 0 : 1;
    updateMusicVolume();
    if (activeMission.current)
      setMediaVolume(activeMission.current, mission[0]);
    setMuted(muteState.current);
  }

  useEffect(() => {
    updateMusicVolume();
  }, [music[0], embeddedVideoCount]);
  useEffect(() => {
    if (activeMission.current)
      setMediaVolume(activeMission.current, mission[0]);
  }, [mission[0]]);
  useEffect(
    () => () => {
      if (context.current) {
        void context.current.close().catch(() => {});
        context.current = null;
        output.current = null;
      }
    },
    [],
  );

  function beginEffect() {
    const now = performance.now();
    if (muteState.current || effects[0] === 0 || now - lastClick.current < 60)
      return null;
    const audio = getContext();
    if (!audio) return null;
    lastClick.current = now;
    if (audio.state === "suspended") void audio.resume().catch(() => {});
    return audio;
  }

  function click() {
    const audio = beginEffect();
    if (!audio || !output.current) return;
    const at = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.setValueAtTime(700, at);
    tone.frequency.exponentialRampToValueAtTime(380, at + 0.065);
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.linearRampToValueAtTime(effects[0] * 0.19, at + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.072);
    tone.connect(gain).connect(output.current);
    tone.start(at);
    tone.stop(at + 0.08);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
  }

  function missionSignal(id: keyof typeof missionSignals) {
    const audio = beginEffect();
    if (!audio || !output.current) return;
    const { from, to, carrier, duration, staticLevel, wave } =
      missionSignals[id];
    const start = audio.currentTime;
    const end = start + duration;
    const tone = audio.createOscillator();
    tone.type = wave;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, end);

    const noise = audio.createBufferSource();
    const buffer = audio.createBuffer(
      1,
      Math.ceil(audio.sampleRate * duration),
      audio.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++)
      samples[index] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = carrier;
    const staticGain = audio.createGain();
    staticGain.gain.value = staticLevel;

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(effects[0] * 0.22, start + 0.015);
    gain.gain.linearRampToValueAtTime(0, end);
    tone.connect(gain).connect(output.current);
    noise.connect(band).connect(staticGain).connect(gain);
    tone.start(start);
    noise.start(start);
    tone.stop(end);
    tone.onended = () => {
      tone.disconnect();
      noise.disconnect();
      band.disconnect();
      staticGain.disconnect();
      gain.disconnect();
    };
  }

  function startMission(media: HTMLMediaElement) {
    prepareMedia(media, mission[0]);
    const previous = activeMission.current;
    activeMission.current = media;
    if (previous && previous !== media) previous.pause();
    updateMusicVolume();
  }

  function stopMission(media: HTMLMediaElement) {
    if (activeMission.current !== media) return;
    activeMission.current = null;
    updateMusicVolume();
  }

  function releaseMission(media: HTMLMediaElement) {
    stopMission(media);
    const nodes = mediaNodes.current.get(media);
    nodes?.source.disconnect();
    nodes?.gain.disconnect();
    mediaNodes.current.delete(media);
  }

  function playMusic(id: string, automatic = false, useGain = true) {
    const media = player.current;
    if (!media) return;
    const src = audioRoot + id + ".mp3";
    if (media.getAttribute("src") !== src) media.setAttribute("src", src);
    setMusicError(false);
    const level = musicLevel();
    if (useGain) prepareMedia(media, level);
    else setMediaVolume(media, level);
    void media.play().catch((error) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (
        automatic &&
        error instanceof DOMException &&
        error.name === "NotAllowedError"
      )
        return;
      setMusicError(true);
    });
  }

  function selectTrack(id: string) {
    if (id === track) return;
    setTrack(id);
    if (playing) playMusic(id);
    else if (player.current) {
      player.current.setAttribute("src", audioRoot + id + ".mp3");
      setMusicError(false);
    }
  }

  function advanceTrack() {
    if (!wantsMusic.current || !player.current?.ended) return;
    const index = tracks.findIndex((item) => item.id === track);
    const next = tracks[(index + 1) % tracks.length];
    setTrack(next.id);
    playMusic(next.id, false, mediaNodes.current.has(player.current));
  }

  function toggleMusic() {
    wantsMusic.current = !player.current || player.current.paused;
    if (wantsMusic.current) playMusic(track);
    else player.current?.pause();
  }

  const latestMusic = useRef({ playMusic, track });
  latestMusic.current = { playMusic, track };
  useEffect(() => {
    const media = player.current;
    latestMusic.current.playMusic(latestMusic.current.track, true, false);
    const onInteraction = (event: Event) => {
      if (!event.isTrusted) return;
      if (
        event instanceof KeyboardEvent &&
        ["Alt", "Control", "Meta", "Shift", "Escape"].includes(event.key)
      )
        return;
      removeListeners();
      if (
        event.target instanceof Element &&
        event.target.closest("[data-music-toggle]")
      )
        return;
      if (wantsMusic.current)
        latestMusic.current.playMusic(latestMusic.current.track, true);
    };
    function removeListeners() {
      window.removeEventListener("click", onInteraction, true);
      window.removeEventListener("keydown", onInteraction, true);
    }
    window.addEventListener("click", onInteraction, true);
    window.addEventListener("keydown", onInteraction, true);
    return () => {
      removeListeners();
      media?.pause();
    };
  }, []);

  return (
    <AudioContextValue.Provider
      value={{
        music,
        effects,
        mission,
        muted,
        toggleMute,
        click,
        missionSignal,
        startMission,
        stopMission,
        releaseMission,
        changeEmbeddedVideoCount,
        track,
        playing,
        toggleMusic,
        selectTrack,
        musicError,
        musicPlayer: player,
      }}
    >
      {children}
      <audio
        ref={player}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={advanceTrack}
        onError={() => {
          setMusicError(true);
          setPlaying(false);
        }}
      />
    </AudioContextValue.Provider>
  );
}

export function VolumeSlider({
  label,
  channel,
}: {
  label: string;
  channel: Channel;
}) {
  const [level, setLevel] = channel;
  return (
    <label className="audio-volume">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(level * 100)}
        onChange={(event) => setLevel(Number(event.currentTarget.value) / 100)}
      />
      <output>{Math.round(level * 100)}%</output>
    </label>
  );
}

export function AmbientMusicControls() {
  const {
    track,
    selectTrack,
    playing,
    toggleMusic,
    musicError,
    muted,
    toggleMute,
  } = useSiteAudio();
  return (
    <section aria-label="Ambient music">
      <div className="mission-music-controls">
        <label>
          Ambient track{" "}
          <select
            value={track}
            onChange={(event) => selectTrack(event.currentTarget.value)}
          >
            {tracks.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <div className="music-transport">
          <button
            type="button"
            className="quiet"
            data-music-toggle
            data-playing={playing}
            onClick={toggleMusic}
          >
            {playing ? "Pause music" : "Play music"}
          </button>
          <button
            type="button"
            className="quiet"
            data-muted={muted}
            onClick={toggleMute}
          >
            {muted ? "Unmute all audio" : "Mute all audio"}
          </button>
        </div>
      </div>
      <TrackPosition />
      {musicError && (
        <p role="status">Music could not play. Try Play music again.</p>
      )}
    </section>
  );
}

function formatTrackTime(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function TrackPosition() {
  const { musicPlayer } = useSiteAudio();
  const [time, setTime] = useState({ elapsed: 0, duration: 0 });
  useEffect(() => {
    const media = musicPlayer.current;
    if (!media) return;
    const events = ["loadedmetadata", "durationchange", "timeupdate", "emptied"];
    const update = () => setTime({
      elapsed: media.currentTime,
      duration: Number.isFinite(media.duration) ? media.duration : 0,
    });
    events.forEach(event => media.addEventListener(event, update));
    update();
    return () => events.forEach(event => media.removeEventListener(event, update));
  }, [musicPlayer]);
  const clock = formatTrackTime(time.elapsed) + " / " + formatTrackTime(time.duration);
  return <label className="audio-volume track-position">
    <span>Track position</span>
    <input type="range" min={0} max={time.duration || 1} step={0.1} disabled={!time.duration}
      value={Math.min(time.elapsed, time.duration)} aria-valuetext={clock}
      onChange={event => {
        const media = musicPlayer.current;
        if (!media || !Number.isFinite(media.duration)) return;
        media.currentTime = Number(event.currentTarget.value);
        setTime({ elapsed: media.currentTime, duration: media.duration });
      }} />
    <output>{clock}</output>
  </label>;
}

export function SoundtrackCredits() {
  return (
    <section className="soundtrack-credits">
      <h3>Soundtrack credits</h3>
      <ul>
        {tracks.map(item => <li key={item.id}>
          {item.source ? <><a href={item.source}>{item.title}</a> by Scott Buckley</>
            : item.id === "Interstellar-theme"
              ? <>Interstellar Theme · <a href="https://hans-zimmer.com/product/interstellar/">Original score by Hans Zimmer</a>. Recording and license unverified.</>
              : <>{item.title} · SkyFrame Observatory bundled ambient track. No external credit is documented.</>}
        </li>)}
      </ul>
      <p>
        Scott Buckley’s tracks are released under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> and
        encoded for the web.
      </p>
    </section>
  );
}
