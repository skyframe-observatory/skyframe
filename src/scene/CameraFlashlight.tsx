import { useFrame } from '@react-three/fiber'
import { createContext, useContext, useRef } from 'react'
import type { Object3D, SpotLight } from 'three'

export const FlashlightContext = createContext({ value: 0 })
export const useFlashlight = () => useContext(FlashlightContext)

export const flashlightVertex = 'varying vec3 flashlightView; varying vec3 flashlightLocal;\n'
export const flashlightPosition = `
  flashlightView = (modelViewMatrix * vec4(position, 1.0)).xyz;
  flashlightLocal = vec3(
    dot(-flashlightView, normalize(modelViewMatrix[0].xyz)),
    dot(-flashlightView, normalize(modelViewMatrix[1].xyz)),
    dot(-flashlightView, normalize(modelViewMatrix[2].xyz)));
`
export const flashlightFragment = `
  uniform float flashlightEnabled;
  varying vec3 flashlightView;
  varying vec3 flashlightLocal;
  float flashlightBeam(float incidence) {
    float aim = -flashlightView.z / max(length(flashlightView), 0.000000001);
    return flashlightEnabled * smoothstep(0.88, 0.98, aim) * max(0.0, incidence);
  }
`

export default function CameraFlashlight() {
  const light = useRef<SpotLight>(null)
  const target = useRef<Object3D>(null)
  useFrame(({ camera }) => {
    if (!light.current || !target.current) return
    light.current.position.copy(camera.position)
    camera.getWorldDirection(target.current.position).add(camera.position)
    light.current.target = target.current
  })
  return (
    <>
      <object3D ref={target} />
      <spotLight ref={light} intensity={1.9} angle={0.495} penumbra={0.6} decay={0} />
    </>
  )
}
