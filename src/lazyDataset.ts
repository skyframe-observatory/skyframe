import { useEffect, useSyncExternalStore } from 'react'

/**
 * A large static dataset that lives in its own chunk and loads on demand.
 *
 * `get()` is synchronous so existing math helpers keep their shape: it returns `null` until the
 * chunk has arrived. Components that read a dataset call `useDataset`, which starts the load and
 * re-renders once the data is ready (the returned value is also a stable memo dependency).
 */
export type LazyDataset<T> = {
  get(): T | null
  load(): Promise<T | null>
  subscribe(listener: () => void): () => void
}

export function lazyDataset<T>(importer: () => Promise<T>): LazyDataset<T> {
  let value: T | null = null
  let pending: Promise<T | null> | null = null
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    load() {
      if (value) return Promise.resolve(value)
      pending ??= importer().then(
        loaded => {
          value = loaded
          listeners.forEach(listener => listener())
          return loaded
        },
        () => {
          // Allow a later attempt, for example after the connection comes back.
          pending = null
          return null
        },
      )
      return pending
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

/** Reads a dataset and starts loading it while `wanted` is true. Returns `null` until ready. */
export function useDataset<T>(dataset: LazyDataset<T>, wanted = true): T | null {
  const value = useSyncExternalStore(dataset.subscribe, dataset.get, dataset.get)
  useEffect(() => {
    if (wanted && !value) void dataset.load()
  }, [dataset, wanted, value])
  return value
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

/** Loads datasets during idle time after startup, unless the visitor asked to save data. */
export function prefetchWhenIdle(datasets: LazyDataset<unknown>[], delayMs: number) {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? '')) return () => {}
  let cancelled = false
  let idle: number | null = null
  const timer = window.setTimeout(() => {
    const run = () => { if (!cancelled) datasets.forEach(dataset => { void dataset.load() }) }
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(run, { timeout: 5000 })
    else run()
  }, delayMs)
  return () => {
    cancelled = true
    window.clearTimeout(timer)
    if (idle !== null && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle)
  }
}
