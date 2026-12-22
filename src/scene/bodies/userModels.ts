import { useSyncExternalStore } from 'react'

/**
 * 3D models the user loaded from their own computer, one per comet, asteroid or dwarf planet. They live only in this
 * browser tab: the file is read in place through a temporary blob URL and is never uploaded anywhere.
 */
export type UserModel = { url: string; name: string }

const models = new Map<string, UserModel>()
const listeners = new Set<() => void>()
/** A fresh object after every change, so React can tell when to render again. */
let snapshot: Record<string, UserModel> = {}

const emit = () => {
  snapshot = Object.fromEntries(models)
  listeners.forEach(listener => listener())
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }

export function setUserModel(key: string, file: File) {
  const previous = models.get(key)
  if (previous) URL.revokeObjectURL(previous.url)
  models.set(key, { url: URL.createObjectURL(file), name: file.name })
  emit()
}

export function clearUserModel(key: string) {
  const previous = models.get(key)
  if (!previous) return
  URL.revokeObjectURL(previous.url)
  models.delete(key)
  emit()
}

export function useUserModel(key: string) {
  return useSyncExternalStore(subscribe, () => models.get(key) ?? null, () => null)
}

export function useUserModels() {
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot)
}
