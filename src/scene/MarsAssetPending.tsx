import { useEffect } from 'react'
import type { MarsMoonId } from './bodies/marsSystem'

export type MarsAsset = 'mars' | MarsMoonId
export type ReportMarsLoading = (asset: MarsAsset, loading: boolean) => void

export default function MarsAssetPending({ asset, report }: { asset: MarsAsset; report: ReportMarsLoading }) {
  useEffect(() => {
    report(asset, true)
    return () => report(asset, false)
  }, [asset, report])
  return null
}
