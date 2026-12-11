import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { BufferGeometry, Float32BufferAttribute } from 'three'

export default function EnceladusPlumes({ radius }: { radius: number }) {
  const height = useThree(state => state.size.height)
  const geometry = useMemo(() => {
    const positions: number[] = []
    const opacities: number[] = []
    let seed = 137
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      return seed / 4294967296
    }
    // Several overlapping, diverging jets approximate the south polar tiger stripes.
    for (let jet = 0; jet < 8; jet++) {
      const angle = jet * 2.4
      const ventX = Math.cos(angle) * (0.05 + 0.031 * jet)
      const ventZ = Math.sin(angle) * (0.05 + 0.031 * jet)
      const ventY = -Math.sqrt(1 - ventX * ventX - ventZ * ventZ)
      for (let i = 0; i < 280; i++) {
        const altitude = random() ** 1.55 * (0.7 + 0.13 * jet)
        const spread = 0.006 + altitude * 0.14
        const azimuth = random() * Math.PI * 2
        const drift = Math.sqrt(random()) * spread
        positions.push(
          ventX + altitude * (ventX * 0.9 + 0.04) + Math.cos(azimuth) * drift,
          ventY - altitude,
          ventZ + altitude * ventZ * 0.9 + Math.sin(azimuth) * drift,
        )
        opacities.push((1 - altitude / (0.72 + 0.13 * jet)) ** 1.5 * (0.06 + random() * 0.13))
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('opacity', new Float32BufferAttribute(opacities, 1))
    return geometry
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const uniforms = useMemo(() => ({ radius: { value: radius }, viewportHeight: { value: height } }), [radius, height])

  return (
    <points geometry={geometry} scale={radius}>
      <shaderMaterial uniforms={uniforms} transparent depthWrite={false} toneMapped={false}
        vertexShader={`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          attribute float opacity;
          varying float particleOpacity;
          uniform float viewportHeight;
          uniform float radius;
          void main() {
            vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
            float moonPixels = viewportHeight * projectionMatrix[1][1] * radius / (2.0 * max(0.00001, -viewPosition.z));
            gl_Position = projectionMatrix * viewPosition;
            gl_PointSize = clamp(moonPixels * 0.1, 1.0, 32.0);
            particleOpacity = opacity * smoothstep(9.0, 42.0, moonPixels);
            #include <logdepthbuf_vertex>
          }
        `}
        fragmentShader={`
          #include <common>
          #include <logdepthbuf_pars_fragment>
          varying float particleOpacity;
          void main() {
            #include <logdepthbuf_fragment>
            float radius = length(gl_PointCoord - 0.5) * 2.0;
            float glow = 1.0 - smoothstep(0.0, 1.0, radius);
            gl_FragColor = vec4(0.75, 0.89, 1.0, glow * glow * particleOpacity);
          }
        `} />
    </points>
  )
}
