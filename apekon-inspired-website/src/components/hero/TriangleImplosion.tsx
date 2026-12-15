import { useFrame } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { brand } from '../../config/brand'
import { IMPLOSION_GRID_FRAGMENT_SHADER, IMPLOSION_GRID_VERTEX_SHADER } from './shaders'

export type ImplosionProgressRef = MutableRefObject<{
  implode: number
  gridIntensity: number
  sphereReveal: number
  condenseFlash: number
}>

export function TriangleImplosion({
  visible = true,
  loopActive = false,
  progressRef,
  loopScrollRef,
  sphereCenterNDC,
}: {
  visible?: boolean
  loopActive?: boolean
  progressRef: ImplosionProgressRef
  loopScrollRef?: MutableRefObject<number>
  sphereCenterNDC: MutableRefObject<{ x: number; y: number }>
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const gridMatRef = useRef<THREE.ShaderMaterial>(null)

  const gridShaderArgs = useMemo(
    () => ({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uResolution: { value: new THREE.Vector2(1280, 720) },
        uDpr: { value: 1 },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uIntensity: { value: 0 },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) },
        uAccent: { value: new THREE.Color(brand.colors.primary) },
      },
      vertexShader: IMPLOSION_GRID_VERTEX_SHADER,
      fragmentShader: IMPLOSION_GRID_FRAGMENT_SHADER,
    }),
    [],
  )

  useFrame((state) => {
    const p = progressRef.current
    const lp = loopActive && loopScrollRef ? loopScrollRef.current : 0
    const isLoopWave = loopActive && lp > 0.03 && lp < 0.88

    let effProgress = p.implode
    let effIntensity = p.gridIntensity
    let cx = sphereCenterNDC.current.x
    let cy = sphereCenterNDC.current.y

    if (isLoopWave) {
      const waveT = Math.min(1, Math.max(0, (lp - 0.05) / 0.72))
      effProgress = waveT * waveT * (3 - 2 * waveT)
      const fadeIn = Math.min(1, Math.max(0, (lp - 0.04) / 0.16))
      const fadeOut = Math.min(1, Math.max(0, (0.86 - lp) / 0.24))
      effIntensity = Math.min(fadeIn, fadeOut) * 0.92
      cx = 0.5
      cy = 0.5
    }

    const active = visible && effIntensity > 0.002
    if (meshRef.current) {
      meshRef.current.visible = active
    }
    if (!active || !gridMatRef.current) return

    gridMatRef.current.uniforms.uResolution.value.set(
      state.size.width * state.viewport.dpr,
      state.size.height * state.viewport.dpr,
    )
    gridMatRef.current.uniforms.uDpr.value = state.viewport.dpr
    gridMatRef.current.uniforms.uTime.value = state.clock.elapsedTime
    gridMatRef.current.uniforms.uProgress.value = effProgress
    gridMatRef.current.uniforms.uIntensity.value = effIntensity
    gridMatRef.current.uniforms.uCenter.value.set(cx, cy)
  })

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={2} visible={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={gridMatRef} args={[gridShaderArgs]} />
    </mesh>
  )
}
