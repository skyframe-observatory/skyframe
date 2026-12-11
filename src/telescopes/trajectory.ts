// Lower bound on actual sample timestamps. OEM intervals can vary at segment boundaries.
export function orbitSampleIndex(samples: readonly number[][], epoch: number) {
  let lo = 0
  let hi = samples.length
  while (lo < hi) {
    const middle = (lo + hi) >>> 1
    if (samples[middle][0] < epoch) lo = middle + 1
    else hi = middle
  }
  return lo
}

export function interpolateTrajectory(a: number[], b: number[], t: number) {
  if (a.length < 7 || b.length < 7) return [1, 2, 3].map(axis => a[axis] + (b[axis] - a[axis]) * t)
  const step = (b[0] - a[0]) / 1000
  const t2 = t * t
  const t3 = t2 * t
  return [1, 2, 3].map(axis => (2 * t3 - 3 * t2 + 1) * a[axis] + (t3 - 2 * t2 + t) * step * a[axis + 3]
    + (-2 * t3 + 3 * t2) * b[axis] + (t3 - t2) * step * b[axis + 3])
}

