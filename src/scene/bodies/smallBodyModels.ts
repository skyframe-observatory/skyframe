import models from './small-body-models.json'

/** A real shape model of a comet or asteroid, built by scripts/fetch-small-body-models.py. */
export type SmallBodyModel = {
  /** Path under public/. */
  file: string
  /** Real length of the longest side, in km. */
  lengthKm: number
  credit: string
}

/** Keyed by the target key in the small-body data. Bodies with no published shape model are missing. */
export const smallBodyModels: Record<string, SmallBodyModel | undefined> = models
