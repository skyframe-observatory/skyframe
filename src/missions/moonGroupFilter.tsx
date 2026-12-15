export type MoonGroupFilter = 'all' | 'major' | 'inner' | 'irregular'

const labels: Record<MoonGroupFilter, string> = {
  all: 'All groups',
  major: 'Major',
  inner: 'Inner',
  irregular: 'Irregular',
}

/** List/scene filter for large moon catalogs (Jupiter, Saturn, Uranus, Neptune). */
export function MoonGroupFilterControls({ value, onChange, includeMajor = true }: {
  value: MoonGroupFilter
  onChange: (value: MoonGroupFilter) => void
  includeMajor?: boolean
}) {
  const options = (includeMajor
    ? ['all', 'major', 'inner', 'irregular']
    : ['all', 'inner', 'irregular']) as MoonGroupFilter[]
  return (
    <div className="moon-group-filters" role="group" aria-label="Moon group filter">
      {options.map(option => (
        <button key={option} type="button" className="quiet all-moons-toggle"
          aria-pressed={value === option} onClick={() => onChange(option)}>
          {labels[option]}
        </button>
      ))}
    </div>
  )
}

export function moonMatchesGroupFilter(
  filter: MoonGroupFilter,
  group: 'galilean' | 'inner' | 'irregular' | string,
  featured: boolean,
) {
  if (filter === 'all') return true
  if (filter === 'major') return featured || group === 'galilean'
  if (filter === 'inner') return group === 'inner' || group === 'galilean'
  return group === 'irregular'
}
