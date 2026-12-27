export const galleryInitial = 10
export const galleryStep = 5

export default function GalleryMore({ remaining, onMore, onAll, moreLabel, allLabel = 'Open all', moreAria, allAria }: {
  remaining: number
  onMore: (count: number) => void
  onAll: () => void
  moreLabel?: string
  allLabel?: string
  moreAria?: string
  allAria?: string
}) {
  if (remaining <= 0) return null
  return (
    <div className="gallery-more-row">
      <button type="button" className="quiet gallery-more" aria-label={moreAria} onClick={() => onMore(galleryStep)}>
        {moreLabel ?? `Load more (${remaining} remaining)`}
      </button>
      <button type="button" className="quiet gallery-more" aria-label={allAria} onClick={onAll}>
        {allLabel}
      </button>
      {remaining > galleryStep && (
        <button type="button" className="quiet gallery-more" onClick={() => onMore(10)}>+10</button>
      )}
      {remaining > 10 && (
        <button type="button" className="quiet gallery-more" onClick={() => onMore(15)}>+15</button>
      )}
    </div>
  )
}
