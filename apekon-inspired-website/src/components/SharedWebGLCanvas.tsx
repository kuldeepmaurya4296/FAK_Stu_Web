import { Canvas, useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { Suspense, useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { Footer3DGroup } from './footer/Footer3DGroup'
import { Dust, SilkBackdropPlane } from './hero/DarkSceneBackdrop'
import {
  HalftoneSilhouette,
  type ScrollStageRef,
  type SphereProjectionUpdate,
  type SphereScreenState,
} from './hero/HalftoneSilhouette'
import { TriangleImplosion } from './hero/TriangleImplosion'

function SharedScene({
  heroInView,
  loopActive,
  darkBackdropVisible,
  footerInView,
  tourActive,
  implosionActive,
  immediateSphere,
  replayToken,
  scrollStateRef,
  footerScrollRef,
  loopScrollRef,
  reduceMotion,
  onScreenStateChange,
  audioEnergyRef,
  soundOn,
  onTogglePlay,
}: {
  heroInView: boolean
  loopActive: boolean
  darkBackdropVisible: boolean
  footerInView: boolean
  tourActive: boolean
  implosionActive: boolean
  immediateSphere: boolean
  replayToken: number
  scrollStateRef: ScrollStageRef
  footerScrollRef: MutableRefObject<number>
  loopScrollRef: MutableRefObject<number>
  reduceMotion: boolean
  onScreenStateChange: (next: SphereScreenState) => void
  audioEnergyRef: MutableRefObject<number>
  soundOn: boolean
  onTogglePlay: () => void
}) {
  const progressRef = useRef({
    implode: 0,
    gridIntensity: 0,
    sphereReveal: immediateSphere ? 1 : 0,
    condenseFlash: 0,
  })
  const tourCameraRef = useRef({ x: 0, y: 0, z: 6 })
  const cameraSettledRef = useRef(true)
  const sphereCenterNDC = useRef({ x: 0.5, y: 0.5 })
  const hasPlayedImplosion = useRef(immediateSphere)

  const handleProjectionUpdate = useCallback<SphereProjectionUpdate>(
    ({ cx, cy, radiusPx, visible, hovering, ndcX, ndcY }) => {
      sphereCenterNDC.current.x = ndcX
      sphereCenterNDC.current.y = ndcY
      onScreenStateChange({ cx, cy, radiusPx, visible, hovering })
    },
    [onScreenStateChange],
  )

  useEffect(() => {
    cameraSettledRef.current = false
    if (!tourActive) {
      const camState = tourCameraRef.current
      const ctx = gsap.context(() => {
        gsap.to(camState, {
          x: 0,
          y: 0,
          z: 6,
          duration: 0.9,
          ease: 'power3.out',
        })
      })
      return () => ctx.revert()
    }

    const camState = tourCameraRef.current
    const prog = progressRef.current
    const ctx = gsap.context(() => {
      gsap
        .timeline()
        .to(camState, { x: 0.54, y: 0.16, z: 3.62, duration: 1.25, ease: 'power3.inOut' }, 0)
        .to(prog, { condenseFlash: 0.85, duration: 0.5, ease: 'power2.out' }, 0.35)
        .to(prog, { condenseFlash: 0, duration: 0.75, ease: 'power2.out' }, 0.85)
        .to(camState, { x: -0.52, y: -0.14, z: 3.85, duration: 1.35, ease: 'power2.inOut' }, 1.25)
        .to(camState, { x: 0, y: 0, z: 6, duration: 1.0, ease: 'power3.inOut' }, 2.6)
    })

    return () => ctx.revert()
  }, [tourActive])

  const prevReplayRef = useRef(0)

  useEffect(() => {
    if (immediateSphere) {
      progressRef.current = { implode: 1, gridIntensity: 0, sphereReveal: 1, condenseFlash: 0 }
      hasPlayedImplosion.current = true
      return
    }

    const isReplay = replayToken > prevReplayRef.current
    if (isReplay) {
      prevReplayRef.current = replayToken
      hasPlayedImplosion.current = false
    }

    if (!implosionActive || hasPlayedImplosion.current) return
    hasPlayedImplosion.current = true

    const state = progressRef.current
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      tl.set(state, { implode: 0, gridIntensity: 0, sphereReveal: 0, condenseFlash: 0 })
        .to(state, { gridIntensity: 0.42, duration: 0.18, ease: 'sine.out' }, 0)
        .to(state, { implode: 1, duration: 1.25, ease: 'power2.inOut' }, 0)
        .to(state, { sphereReveal: 1, duration: 1.48, ease: 'power2.out' }, 0.05)
        .to(state, { condenseFlash: 1, duration: 0.24, ease: 'power2.out' }, 1.05)
        .to(state, { condenseFlash: 0, duration: 0.48, ease: 'power2.out' }, 1.29)
        .to(state, { gridIntensity: 0, duration: 0.36, ease: 'power2.in' }, 1.02)
    })

    return () => ctx.revert()
  }, [implosionActive, immediateSphere, replayToken])

  useFrame((state, delta) => {
    const cam = state.camera
    if (!heroInView && cameraSettledRef.current) return

    const tCam = heroInView ? tourCameraRef.current : { x: 0, y: 0, z: 6 }
    const smooth = 1 - Math.pow(0.002, Math.min(delta, 0.05))
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, tCam.x, smooth)
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, tCam.y, smooth)
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, tCam.z, smooth)

    if (
      !heroInView &&
      Math.abs(cam.position.x) < 0.002 &&
      Math.abs(cam.position.y) < 0.002 &&
      Math.abs(cam.position.z - 6) < 0.002
    ) {
      cam.position.set(0, 0, 6)
      cameraSettledRef.current = true
    } else if (heroInView) {
      cameraSettledRef.current = false
    }

    cam.lookAt(0, 0.04, 0)
  })

  const sphereGroupVisible = heroInView || loopActive

  return (
    <>
      <color attach="background" args={['#ffffff']} />

      <group visible={darkBackdropVisible}>
        <SilkBackdropPlane
          visible={darkBackdropVisible}
          loopActive={loopActive}
          loopScrollRef={loopScrollRef}
          progressRef={progressRef}
          audioEnergyRef={audioEnergyRef}
        />
        <Dust visible={darkBackdropVisible} seed={9147} />
      </group>

      <group visible={sphereGroupVisible}>
        <TriangleImplosion
          visible={sphereGroupVisible}
          loopActive={loopActive}
          progressRef={progressRef}
          loopScrollRef={loopScrollRef}
          sphereCenterNDC={sphereCenterNDC}
        />
        <HalftoneSilhouette
          inView={sphereGroupVisible}
          loopActive={loopActive}
          loopScrollRef={loopScrollRef}
          progressRef={progressRef}
          scrollStateRef={scrollStateRef}
          onProjectionUpdate={handleProjectionUpdate}
          audioEnergyRef={audioEnergyRef}
          soundOn={soundOn}
          onTogglePlay={onTogglePlay}
        />
      </group>

      <Footer3DGroup
        inView={footerInView}
        scrollRef={footerScrollRef}
        loopScrollRef={loopScrollRef}
        reduceMotion={reduceMotion}
      />
    </>
  )
}

/**
 * Single fixed full-viewport WebGL canvas sharing Hero, dark silk + dust backdrop,
 * and Footer 3D objects, capped at dpr [1, 1.5] with high-performance context and culling.
 */
export default function SharedWebGLCanvas({
  heroInView = true,
  loopActive = false,
  darkBackdropVisible = true,
  footerInView = false,
  tourActive = false,
  implosionActive = false,
  immediateSphere = false,
  replayToken = 0,
  scrollStateRef,
  footerScrollRef,
  loopScrollRef,
  reduceMotion = false,
  onScreenStateChange,
  audioEnergyRef,
  soundOn = false,
  onTogglePlay,
}: {
  heroInView?: boolean
  loopActive?: boolean
  darkBackdropVisible?: boolean
  footerInView?: boolean
  tourActive?: boolean
  implosionActive?: boolean
  immediateSphere?: boolean
  replayToken?: number
  scrollStateRef: ScrollStageRef
  footerScrollRef: MutableRefObject<number>
  loopScrollRef: MutableRefObject<number>
  reduceMotion?: boolean
  onScreenStateChange: (next: SphereScreenState) => void
  audioEnergyRef: MutableRefObject<number>
  soundOn?: boolean
  onTogglePlay: () => void
}) {
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden',
  )

  useEffect(() => {
    const onVisChange = () => setTabHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [])

  const anyActive = !tabHidden && (darkBackdropVisible || heroInView || loopActive || footerInView)

  return (
    <div className="shared-webgl-stage" aria-hidden="true">
      <Canvas
        frameloop={anyActive ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: false,
          stencil: false,
          powerPreference: 'high-performance',
        }}
        camera={{ position: [0, 0, 6], fov: 42 }}
        performance={{ min: 0.5 }}
        onCreated={() => {
          ;(window as Window & { __fakhriWebglReady?: boolean }).__fakhriWebglReady = true
          window.dispatchEvent(new CustomEvent('fakhri:webgl-ready'))
        }}
      >
        <Suspense fallback={null}>
          <SharedScene
            heroInView={heroInView}
            loopActive={loopActive}
            darkBackdropVisible={darkBackdropVisible}
            footerInView={footerInView}
            tourActive={tourActive}
            implosionActive={implosionActive}
            immediateSphere={immediateSphere}
            replayToken={replayToken}
            scrollStateRef={scrollStateRef}
            footerScrollRef={footerScrollRef}
            loopScrollRef={loopScrollRef}
            reduceMotion={reduceMotion}
            onScreenStateChange={onScreenStateChange}
            audioEnergyRef={audioEnergyRef}
            soundOn={soundOn}
            onTogglePlay={onTogglePlay}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
