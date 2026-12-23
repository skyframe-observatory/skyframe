/** Near plane that stays in front of a model, including when the camera has zoomed inside its bounds. */
export function modelNearPlane(distance: number, radius: number) {
  const gap = distance - radius
  // Keep a wide gap in front of the nearest expected surface so thin panels
  // stay visible while the camera orbits, including when bounds are a little short.
  if (gap > Math.max(radius * 0.02, 1e-8)) return Math.min(0.002, Math.max(gap * 0.06, 1e-9))
  return Math.min(0.002, Math.max(distance * 0.0004, 1e-9))
}
