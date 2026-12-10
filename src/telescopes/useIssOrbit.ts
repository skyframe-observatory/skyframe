import { useEffect, useState } from 'react'

export type IssOrbit = number[][]

export function useIssOrbit(enabled: boolean) {
  const [samples, setSamples] = useState<IssOrbit | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!enabled || samples || failed) return
    let active = true
    import('./iss-orbit.json').then(
      module => { if (active) setSamples(module.default) },
      () => { if (active) setFailed(true) },
    )
    return () => { active = false }
  }, [enabled, samples, failed])

  return { samples, failed }
}
