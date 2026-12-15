import { useEffect, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Object3D, SRGBColorSpace, TextureLoader, Vector3 } from 'three'

/** Framed photo on the reconstructed sightline — same pattern as the Earth ISS frame. */
export default function SurfacePhotoFrame({
  file,
  observer,
  target,
  framePosition,
  frameWidth,
  aspect,
  onFrame,
}: {
  file: string
  /** Camera / craft side of the sightline (faces the frame). */
  observer: Vector3
  target: Vector3
  framePosition?: Vector3
  frameWidth?: number
  aspect?: number
  onFrame: () => void
}) {
  const image = useLoader(TextureLoader, import.meta.env.BASE_URL + file)
  image.colorSpace = SRGBColorSpace
  const imageAspect = image.image?.width && image.image?.height
    ? image.image.width / image.image.height
    : 1
  const resolvedAspect = aspect ?? imageAspect

  const frame = useMemo(() => {
    const toward = target.clone().sub(observer).normalize()
    const position = framePosition?.clone() ?? observer.clone().lerp(target, 0.47)
    // Face the camera/craft like IssPhotoFrame so the published image reads correctly.
    const object = new Object3D()
    object.position.copy(position)
    object.lookAt(observer)

    const width = frameWidth ?? observer.distanceTo(position) * 0.72
    const height = width / Math.max(resolvedAspect, 0.2)
    const geometry = new BufferGeometry().setFromPoints([
      new Vector3(-width / 2, -height / 2, 0),
      new Vector3(width / 2, -height / 2, 0),
      new Vector3(width / 2, height / 2, 0),
      new Vector3(-width / 2, height / 2, 0),
    ])
    return { object, width, height, geometry, toward }
  }, [observer, target, framePosition, frameWidth, resolvedAspect])
  useEffect(() => () => frame.geometry.dispose(), [frame])
  return (
    <group position={frame.object.position} quaternion={frame.object.quaternion}>
      <mesh onClick={onFrame}>
        <planeGeometry args={[frame.width, frame.height]} />
        <meshBasicMaterial map={image} side={DoubleSide} toneMapped={false} />
      </mesh>
      <lineLoop geometry={frame.geometry}>
        <lineBasicMaterial color="white" depthWrite={false} toneMapped={false} />
      </lineLoop>
    </group>
  )
}
