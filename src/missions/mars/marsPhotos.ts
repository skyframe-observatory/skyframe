import photos from './mars-photos.json'

export type MarsPhoto = (typeof photos)[number]
export const marsPhotos = photos
export const marsPhotoById = Object.fromEntries(photos.map(photo => [photo.id, photo])) as Record<string, MarsPhoto>
