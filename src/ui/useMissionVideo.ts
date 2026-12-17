import { useCallback, useRef } from 'react'
import type { SyntheticEvent } from 'react'
import { useSiteAudio } from './SiteAudio'

export default function useMissionVideo() {
  const audio = useSiteAudio()
  const video = useRef<HTMLVideoElement | null>(null)
  const release = useRef(audio.releaseMission)
  release.current = audio.releaseMission
  const ref = useCallback((element: HTMLVideoElement | null) => {
    if (video.current && video.current !== element) {
      video.current.pause()
      release.current(video.current)
    }
    video.current = element
  }, [])

  const stop = (event: SyntheticEvent<HTMLVideoElement>) => audio.stopMission(event.currentTarget)
  return {
    ref,
    onPlay: (event: SyntheticEvent<HTMLVideoElement>) => audio.startMission(event.currentTarget),
    onPause: stop,
    onEnded: stop,
    onError: stop,
  }
}
