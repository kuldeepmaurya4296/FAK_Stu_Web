import { useFrame } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { brand } from '../../config/brand'
import { SILK_FRAGMENT_SHADER, SILK_VERTEX_SHADER } from './shaders'
import type { ImplosionProgressRef } from './TriangleImplosion'

function mulberry32(seed: number) {
  return () => {
    let value = (seed += 0x6d2b79f5)
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function SilkBackdropPlane({
  visible = true,
  progressRef,
  audioEnergyRef,
}: {
  visible?: boolean
  progressRef?: ImplosionProgressRef
  audioEnergyRef?: MutableRefObject<number>
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const pointerLerpRef = useRef(new THREE.Vector2(0.5, 0.5))
  const pointerTargetRef = useRef(new THREE.Vector2(0.5, 0.5))

  const shaderArgs = useMemo(
    () => ({
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1280, 720) },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uAccent: { value: new THREE.Color(brand.colors.primary) },
        uImplodeProgress: { value: 0 },
        uImplodeStrength: { value: 0 },
        uAudioEnergy: { value: 0 },
      },
      vertexShader: SILK_VERTEX_SHADER,
      fragmentShader: SILK_FRAGMENT_SHADER,
    }),
    [],
  )

  useFrame((state, delta) => {
    if (!visible || !matRef.current) return
    const targetX = state.pointer.x * 0.5 + 0.5
    const targetY = state.pointer.y * 0.5 + 0.5
    pointerTargetRef.current.set(targetX, targetY)
    pointerLerpRef.current.lerp(
      pointerTargetRef.current,
      1 - Math.exp(-3.5 * Math.min(delta, 0.05)),
    )

    matRef.current.uniforms.uTime.value = state.clock.elapsedTime
    matRef.current.uniforms.uResolution.value.set(state.size.width, state.size.height)
    matRef.current.uniforms.uPointer.value.copy(pointerLerpRef.current)
    matRef.current.uniforms.uImplodeProgress.value = progressRef ? progressRef.current.implode : 1
    matRef.current.uniforms.uImplodeStrength.value = progressRef ? progressRef.current.gridIntensity : 0
    matRef.current.uniforms.uAudioEnergy.value = audioEnergyRef ? audioEnergyRef.current : 0
  })

  return (
    <mesh position={[0, 0, -5]} renderOrder={-10} frustumCulled={false} visible={visible}>
      <planeGeometry args={[34, 20, 1, 1]} />
      <shaderMaterial ref={matRef} args={[shaderArgs]} />
    </mesh>
  )
}

export function Dust({ visible = true, seed = 9147 }: { visible?: boolean; seed?: number }) {
  const pointsRef = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const random = mulberry32(seed)
    const values = new Float32Array(240 * 3)
    for (let i = 0; i < 240; i += 1) {
      values[i * 3] = (random() - 0.5) * 12
      values[i * 3 + 1] = (random() - 0.5) * 7.5
      values[i * 3 + 2] = (random() - 0.5) * 5 - 1.2
    }
    return values
  }, [seed])

  useFrame((state) => {
    if (!visible || !pointsRef.current) return
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.018
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.025
  })

  return (
    <points ref={pointsRef} visible={visible}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.019} color="#ffffff" transparent opacity={0.36} sizeAttenuation depthWrite={false} />
    </points>
  )
}
