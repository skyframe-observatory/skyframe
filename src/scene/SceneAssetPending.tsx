import type { PlutoMoonId } from './bodies/plutoSystem'
import type { NeptuneMoonId } from './bodies/neptuneSystem'
import type { UranusMoonId } from './bodies/uranusSystem'
import type { SaturnMoonId } from './bodies/saturnSystem'
import { useEffect } from 'react'
import type { JupiterMoonId } from './bodies/jupiterSystem'
import type { MarsMoonId } from './bodies/marsSystem'
import type { PlanetId } from './bodies/planets'
import type { TelescopeId } from '../telescopes/observation'

export type SceneAsset = PlanetId | MarsMoonId | JupiterMoonId | SaturnMoonId | UranusMoonId | NeptuneMoonId | PlutoMoonId | TelescopeId | 'earth' | 'moon' | 'sun'
export type ReportSceneLoading = (asset: SceneAsset, loading: boolean) => void

export default function SceneAssetPending({ asset, report }: { asset: SceneAsset; report: ReportSceneLoading }) {
  useEffect(() => {
    report(asset, true)
    return () => report(asset, false)
  }, [asset, report])
  return null
}
