import photos from './iss-crew-photos.json'

export type IssCrewPhoto = (typeof photos)[number] & {
  image: string
  thumb: string
}

export const issCrewPhotos: IssCrewPhoto[] = photos.map(photo => ({
  ...photo,
  image: 'telescopes/iss/crew/' + photo.id + '.webp',
  thumb: 'telescopes/iss/crew/' + photo.id + '-thumb.webp',
}))
