import photos from './earth-photos.json'

export type EarthObservationPhoto = (typeof photos)[number]
export const earthObservationPhotos = photos
export const earthObservationPhotoById = Object.fromEntries(
  photos.map(photo => [photo.id, photo]),
) as Record<string, EarthObservationPhoto>
