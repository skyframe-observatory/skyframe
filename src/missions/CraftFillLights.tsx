/** Local fill so PBR craft materials stay readable in the dim solar-system view. */
export default function CraftFillLights({
  size,
  color = '#e8f0ff',
}: {
  /** Approximate craft extent in scene units (Earth radii). */
  size: number
  color?: string
}) {
  const reach = Math.max(size * 12, 0.004)
  return <>
    <ambientLight intensity={0.55} />
    <pointLight
      position={[size * 2.4, size * 3.8, size * 3.0]}
      color={color}
      intensity={2.1}
      distance={reach}
      decay={0}
    />
    <pointLight
      position={[-size * 2.8, size * 1.4, -size * 2.0]}
      color="#9bb8ff"
      intensity={1.15}
      distance={reach * 0.95}
      decay={0}
    />
  </>
}
