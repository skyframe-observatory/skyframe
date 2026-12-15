import photos from './mercury-photos.json'

export type MercuryPhoto = (typeof photos)[number]
export const mercuryPhotos = photos
export const mercuryPhotoById = Object.fromEntries(photos.map(photo => [photo.id, photo])) as Record<string, MercuryPhoto>
