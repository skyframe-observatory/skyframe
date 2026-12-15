import photos from './venus-photos.json'

export type VenusPhoto = (typeof photos)[number]
export const venusPhotos = photos
export const venusPhotoById = Object.fromEntries(photos.map(photo => [photo.id, photo])) as Record<string, VenusPhoto>
