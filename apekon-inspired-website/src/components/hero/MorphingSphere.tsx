import { useFrame } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { brand } from '../../config/brand'
import type { ImplosionProgressRef } from './TriangleImplosion'
import {
  LATTICE_FRAGMENT_SHADER,
  LATTICE_VERTEX_SHADER,
  OBSIDIAN_BACKSHELL_FRAGMENT_SHADER,
  OBSIDIAN_SPHERE_FRAGMENT_SHADER,
  OBSIDIAN_SPHERE_VERTEX_SHADER,
} from './shaders'

export type SphereScreenState = {
  cx: number
  cy: number
  radiusPx: number
  visible: boolean
  hovering: boolean
}

export type SphereProjectionUpdate = (state: SphereScreenState & { ndcX: number; ndcY: number }) => void

function createBarycentricIcosahedron(radius: number, detail: number) {
  const base = new THREE.IcosahedronGeometry(radius, detail)
  const nonIndexed = base.index ? base.toNonIndexed() : base
  if (base !== nonIndexed) base.dispose()

  const posCount = nonIndexed.attributes.position.count
  const bary = new Float32Array(posCount * 3)
  for (let i = 0; i < posCount; i += 3) {
    bary[i * 3] = 1
    bary[i * 3 + 1] = 0
    bary[i * 3 + 2] = 0

    bary[(i + 1) * 3] = 0
    bary[(i + 1) * 3 + 1] = 1
    bary[(i + 1) * 3 + 2] = 0

    bary[(i + 2) * 3] = 0
    bary[(i + 2) * 3 + 1] = 0
    bary[(i + 2) * 3 + 2] = 1
  }
  nonIndexed.setAttribute('aBary', new THREE.BufferAttribute(bary, 3))
  return nonIndexed
}

function extractUniqueVertices(radius: number, detail: number) {
  const geo = new THREE.IcosahedronGeometry(radius, detail)
  const pos = geo.attributes.position
  const seen = new Set<string>()
  const pts: number[] = []
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const key = `${x.toFixed(3)}_${y.toFixed(3)}_${z.toFixed(3)}`
    if (!seen.has(key)) {
      seen.add(key)
      pts.push(x, y, z)
    }
  }
  geo.dispose()
  const pointsGeo = new THREE.BufferGeometry()
  pointsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return pointsGeo
}

export type ScrollStageRef = MutableRefObject<{
  phase1: number
  phase2: number
  phase3: number
  sphereScale: number
}>

export function MorphingSphere({
  inView = true,
  loopActive = false,
  loopScrollRef,
  progressRef,
  scrollStateRef,
  onProjectionUpdate,
  audioEnergyRef,
  soundOn,
  onTogglePlay,
}: {
  inView?: boolean
  loopActive?: boolean
  loopScrollRef?: MutableRefObject<number>
  progressRef: ImplosionProgressRef
  scrollStateRef: ScrollStageRef
  onProjectionUpdate: SphereProjectionUpdate
  audioEnergyRef: MutableRefObject<number>
  soundOn: boolean
  onTogglePlay: () => void
}) {
  const rootGroupRef = useRef<THREE.Group>(null)
  const inViewRef = useRef(inView)
  const loopActiveRef = useRef(loopActive)
  const wasProjectedVisibleRef = useRef(false)

  useEffect(() => {
    inViewRef.current = inView
  }, [inView])

  useEffect(() => {
    loopActiveRef.current = loopActive
  }, [loopActive])
  const shellMeshRef = useRef<THREE.Mesh>(null)
  const backShellMeshRef = useRef<THREE.Mesh>(null)
  const outerLatticeRef = useRef<THREE.Mesh>(null)
  const innerLatticeRef = useRef<THREE.Mesh>(null)
  const nodesRef = useRef<THREE.Points>(null)

  const outerMatRef = useRef<THREE.ShaderMaterial>(null)
  const backMatRef = useRef<THREE.ShaderMaterial>(null)
  const outerLatticeMatRef = useRef<THREE.ShaderMaterial>(null)
  const innerLatticeMatRef = useRef<THREE.ShaderMaterial>(null)
  const nodesMatRef = useRef<THREE.PointsMaterial>(null)

  const hoverStrengthRef = useRef(0)
  const hoverSpeedRef = useRef(0)
  const hoverPointLocalRef = useRef(new THREE.Vector3(0, 0, 1))
  const lastPointerWorldRef = useRef(new THREE.Vector3())
  const hasPrevHitRef = useRef(false)
  const isHoveringRef = useRef(false)
  const pulseRef = useRef(0)
  const solarSurgeRef = useRef(0)
  const arrivalElapsedRef = useRef<number | null>(null)
  const surgeStartRef = useRef<number | null>(null)
  const nextSurgeAtRef = useRef<number>(Number.POSITIVE_INFINITY)
  const prevSoundRef = useRef(soundOn)

  const pointerWindowRef = useRef({ x: 0, y: 0, active: false, overHud: false })
  const latestProjectionRef = useRef({ cx: 0, cy: 0, radiusPx: 220, visible: false })
  const scratchRef = useRef({
    ndc: new THREE.Vector2(),
    worldCenter: new THREE.Vector3(),
    edgeWorld: new THREE.Vector3(),
    cameraRight: new THREE.Vector3(),
    cameraForward: new THREE.Vector3(),
    hitWorld: new THREE.Vector3(),
    hitLocal: new THREE.Vector3(),
    proxPlane: new THREE.Plane(),
    sphereBounds: new THREE.Sphere(new THREE.Vector3(), 1.3),
    projectedCenter: new THREE.Vector3(),
    projectedEdge: new THREE.Vector3(),
  })

  const outerShellGeo = useMemo(() => new THREE.IcosahedronGeometry(0.92, 30), [])
  const backShellGeo = useMemo(() => new THREE.IcosahedronGeometry(0.914, 20), [])
  const outerLatticeGeo = useMemo(() => createBarycentricIcosahedron(0.896, 3), [])
  const innerCoreLatticeGeo = useMemo(() => createBarycentricIcosahedron(0.68, 2), [])
  const latticeNodesGeo = useMemo(() => extractUniqueVertices(0.898, 3), [])

  const outerShellArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      uniforms: {
        uTime: { value: 0 },
        uRadius: { value: 0.92 },
        uRevealAlpha: { value: 0 },
        uPlanetReveal: { value: 0 },
        uHoverStrength: { value: 0 },
        uHoverPoint: { value: new THREE.Vector3(0, 0, 1) },
        uHoverSpeed: { value: 0 },
        uPulse: { value: 0 },
        uSolarSurge: { value: 0 },
        uScrollDarken: { value: 0 },
        uAudioEnergy: { value: 0 },
        uAccent: { value: new THREE.Color(brand.colors.primary) },
      },
      vertexShader: OBSIDIAN_SPHERE_VERTEX_SHADER,
      fragmentShader: OBSIDIAN_SPHERE_FRAGMENT_SHADER,
    }),
    [],
  )

  const backShellArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      uniforms: {
        uTime: { value: 0 },
        uRadius: { value: 0.914 },
        uRevealAlpha: { value: 0 },
        uPlanetReveal: { value: 0 },
        uHoverStrength: { value: 0 },
        uHoverPoint: { value: new THREE.Vector3(0, 0, 1) },
        uHoverSpeed: { value: 0 },
        uPulse: { value: 0 },
        uSolarSurge: { value: 0 },
        uScrollDarken: { value: 0 },
        uAudioEnergy: { value: 0 },
        uAccent: { value: new THREE.Color(brand.colors.primary) },
      },
      vertexShader: OBSIDIAN_SPHERE_VERTEX_SHADER,
      fragmentShader: OBSIDIAN_BACKSHELL_FRAGMENT_SHADER,
    }),
    [],
  )

  const outerLatticeArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRevealAlpha: { value: 0 },
        uHoverStrength: { value: 0 },
        uAudioEnergy: { value: 0 },
        uPulse: { value: 0 },
        uBreathScale: { value: 1 },
        uCoreMix: { value: 0.55 },
        uPrimaryColor: { value: new THREE.Color('#e4e4e7') },
        uGlowColor: { value: new THREE.Color('#880808') },
      },
      vertexShader: LATTICE_VERTEX_SHADER,
      fragmentShader: LATTICE_FRAGMENT_SHADER,
    }),
    [],
  )

  const innerLatticeArgs = useMemo(
    () => ({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uRevealAlpha: { value: 0 },
        uHoverStrength: { value: 0 },
        uAudioEnergy: { value: 0 },
        uPulse: { value: 0 },
        uBreathScale: { value: 1 },
        uCoreMix: { value: 0.25 },
        uPrimaryColor: { value: new THREE.Color('#c91d1d') },
        uGlowColor: { value: new THREE.Color('#610505') },
      },
      vertexShader: LATTICE_VERTEX_SHADER,
      fragmentShader: LATTICE_FRAGMENT_SHADER,
    }),
    [],
  )

  useEffect(() => {
    if (prevSoundRef.current !== soundOn) {
      prevSoundRef.current = soundOn
      pulseRef.current = Math.max(pulseRef.current, 0.72)
    }
  }, [soundOn])

  useEffect(() => {
    let downPos: { x: number; y: number } | null = null

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const overHud =
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, nav, .menu-panel') !== null
      pointerWindowRef.current = { x: event.clientX, y: event.clientY, active: true, overHud }
    }

    const onPointerLeave = () => {
      pointerWindowRef.current.active = false
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, nav, .menu-panel')) {
        downPos = null
        return
      }
      downPos = { x: event.clientX, y: event.clientY }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!downPos || event.button !== 0) return
      const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y)
      downPos = null
      if (moved > 8 || !inViewRef.current) return
      if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, nav, .menu-panel')) return
      const proj = latestProjectionRef.current
      const magneticRadius = Math.max(130, proj.radiusPx * 1.75)
      const distToSphere = Math.hypot(event.clientX - proj.cx, event.clientY - proj.cy)
      if ((isHoveringRef.current || (proj.visible && distToSphere <= magneticRadius)) && progressRef.current.sphereReveal > 0.35) {
        pulseRef.current = 1.0
        onTogglePlay()
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [onTogglePlay, progressRef])

  useEffect(
    () => () => {
      outerShellGeo.dispose()
      backShellGeo.dispose()
      outerLatticeGeo.dispose()
      innerCoreLatticeGeo.dispose()
      latticeNodesGeo.dispose()
    },
    [backShellGeo, innerCoreLatticeGeo, latticeNodesGeo, outerLatticeGeo, outerShellGeo],
  )

  useFrame((state, rawDelta) => {
    const group = rootGroupRef.current
    const shellMesh = shellMeshRef.current
    if (!group || !shellMesh) return

    if (!inViewRef.current) {
      group.visible = false
      isHoveringRef.current = false
      hoverStrengthRef.current = 0
      latestProjectionRef.current = { cx: 0, cy: 0, radiusPx: 0, visible: false }
      if (wasProjectedVisibleRef.current) {
        wasProjectedVisibleRef.current = false
        onProjectionUpdate({
          cx: 0,
          cy: 0,
          radiusPx: 0,
          visible: false,
          hovering: false,
          ndcX: 0.5,
          ndcY: 0.5,
        })
      }
      return
    }

    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    const p = progressRef.current
    const sc = scrollStateRef.current
    const lp = loopActiveRef.current && loopScrollRef ? loopScrollRef.current : 0
    const isLoopCondensing = loopActiveRef.current && lp > 0.005

    const reveal = p.sphereReveal
    const s = scratchRef.current

    // During bottom infinite loop buffer, smoothly condense into centered Hero sphere (lp 0.28 -> 0.84)
    const loopReveal = isLoopCondensing
      ? THREE.MathUtils.smoothstep(lp, 0.28, 0.84)
      : 0
    const activeReveal = isLoopCondensing
      ? loopReveal
      : Math.max(reveal, sc.phase1 > 0.02 || sc.phase2 > 0.02 ? 1 : 0)

    const renderMeshVisible = inViewRef.current && (isLoopCondensing || sc.phase3 < 0.995)
    const visible = activeReveal > 0.005 && renderMeshVisible
    // Keep subtree visible while in Hero so GPU compiles shaders during preloader behind overlay
    group.visible = renderMeshVisible

    // Gentle vertical float at rest, easing smoothly back to exact center during Phase 1 & 2 zoom
    const viewW = state.size.width
    const viewH = state.size.height
    const portraitFactor =
      viewW > 0 && viewH > 0 ? THREE.MathUtils.clamp(viewW / viewH / 0.88, 0.56, 1) : 1
    const calmScroll = isLoopCondensing
      ? THREE.MathUtils.smoothstep(lp, 0.55, 0.95)
      : 1 - THREE.MathUtils.smoothstep(sc.phase1, 0.1, 0.85)
    const portraitLift = (1 - portraitFactor) * 1.15 * calmScroll
    const floatY = Math.sin(elapsed * 0.9) * 0.045 * calmScroll
    group.position.set(0, 0.04 * calmScroll + portraitLift + floatY, 0)

    // Smooth planetary entrance scale multiplied by GSAP ScrollTrigger Phase 1 (1 -> 1.32) & Phase 2 (1.32 -> 6.5)
    const easedReveal = 1 - Math.pow(1 - activeReveal, 3)
    const baseScale = activeReveal <= 0 ? 0.001 : 0.9 + 0.1 * easedReveal
    const portraitScale = THREE.MathUtils.lerp(portraitFactor, 1, sc.phase2)
    const scrollScale = isLoopCondensing ? 1 : sc.sphereScale
    const scaleCurve = baseScale * portraitScale * scrollScale
    const prewarmTinyScale = activeReveal <= 0.005 ? 0.001 : scaleCurve
    group.scale.setScalar(prewarmTinyScale)

    // Fixed full-viewport projection for implosion target & magnetic cursor (zero layout reads)
    group.updateMatrixWorld()
    group.getWorldPosition(s.worldCenter)
    s.cameraRight.set(1, 0, 0).applyQuaternion(state.camera.quaternion)
    s.edgeWorld.copy(s.worldCenter).addScaledVector(s.cameraRight, 0.92 * scaleCurve)

    s.projectedCenter.copy(s.worldCenter).project(state.camera)
    s.projectedEdge.copy(s.edgeWorld).project(state.camera)

    const cx = (s.projectedCenter.x * 0.5 + 0.5) * viewW
    const cy = (-s.projectedCenter.y * 0.5 + 0.5) * viewH
    const radiusPx = Math.hypot(
      (s.projectedEdge.x - s.projectedCenter.x) * 0.5 * viewW,
      (s.projectedEdge.y - s.projectedCenter.y) * 0.5 * viewH,
    )

    // Continuous raycast + proximity detection from window pointer against the analytic bounding sphere
    let hovering = false
    let hoverTargetStrength = 0
    if (
      visible &&
      activeReveal > 0.35 &&
      (isLoopCondensing || sc.phase2 < 0.2) &&
      pointerWindowRef.current.active &&
      !pointerWindowRef.current.overHud &&
      viewW > 0 &&
      viewH > 0
    ) {
      const pw = pointerWindowRef.current
      if (pw.x >= 0 && pw.x <= viewW && pw.y >= 0 && pw.y <= viewH) {
        s.ndc.set((pw.x / viewW) * 2 - 1, -(pw.y / viewH) * 2 + 1)
        state.raycaster.setFromCamera(s.ndc, state.camera)
        s.sphereBounds.center.copy(s.worldCenter)
        s.sphereBounds.radius = 0.96 * scaleCurve
        const hit = state.raycaster.ray.intersectSphere(s.sphereBounds, s.hitWorld)
        if (hit) {
          hovering = true
          hoverTargetStrength = 1.0
          if (hasPrevHitRef.current) {
            const distMoved = s.hitWorld.distanceTo(lastPointerWorldRef.current)
            const speedTarget = Math.min(1.6, (distMoved / Math.max(0.008, delta)) * 0.14)
            hoverSpeedRef.current = THREE.MathUtils.damp(hoverSpeedRef.current, speedTarget, 7, delta)
          }
          lastPointerWorldRef.current.copy(s.hitWorld)
          hasPrevHitRef.current = true

          s.hitLocal.copy(s.hitWorld)
          shellMesh.worldToLocal(s.hitLocal)
          if (s.hitLocal.lengthSq() > 0.0001) {
            s.hitLocal.normalize()
            hoverPointLocalRef.current.lerp(s.hitLocal, 1 - Math.exp(-14 * delta))
          }
        } else {
          // Proximity attraction around the sphere halo so liquid metal responds as pointer approaches
          const distToCenterPx = Math.hypot(pw.x - cx, pw.y - cy)
          const proxOuter = Math.max(120, radiusPx * 1.75)
          if (distToCenterPx <= proxOuter) {
            const proxT = THREE.MathUtils.clamp(
              1 - (distToCenterPx - radiusPx) / Math.max(1, proxOuter - radiusPx),
              0,
              1,
            )
            hoverTargetStrength = proxT * proxT * (3 - 2 * proxT) * 0.56
            s.cameraForward.set(0, 0, -1).applyQuaternion(state.camera.quaternion)
            s.proxPlane.setFromNormalAndCoplanarPoint(s.cameraForward, s.worldCenter)
            if (state.raycaster.ray.intersectPlane(s.proxPlane, s.hitWorld)) {
              s.hitLocal.copy(s.hitWorld)
              shellMesh.worldToLocal(s.hitLocal)
              if (s.hitLocal.lengthSq() > 0.0001) {
                s.hitLocal.normalize()
                hoverPointLocalRef.current.lerp(s.hitLocal, 1 - Math.exp(-10 * delta))
              }
            }
          }
        }
      }
    }

    if (!hovering) {
      hasPrevHitRef.current = false
      hoverSpeedRef.current = THREE.MathUtils.damp(hoverSpeedRef.current, 0, 4.5, delta)
    }

    isHoveringRef.current = hovering
    const projectedVisible = visible && activeReveal > 0.45 && (isLoopCondensing || sc.phase2 < 0.25)
    wasProjectedVisibleRef.current = projectedVisible
    latestProjectionRef.current = { cx, cy, radiusPx, visible: projectedVisible }
    onProjectionUpdate({
      cx,
      cy,
      radiusPx,
      visible: projectedVisible,
      hovering,
      ndcX: s.projectedCenter.x * 0.5 + 0.5,
      ndcY: s.projectedCenter.y * 0.5 + 0.5,
    })

    // Smoothly morph on hover/proximity and gracefully relax back to a perfect sphere on mouse leave
    hoverStrengthRef.current = THREE.MathUtils.damp(
      hoverStrengthRef.current,
      hoverTargetStrength * calmScroll,
      hoverTargetStrength > 0.05 ? 6.5 : 2.5,
      delta,
    )
    if (hoverTargetStrength === 0 && hoverStrengthRef.current < 0.0005) {
      hoverStrengthRef.current = 0
    }

    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 3.2, delta)
    if (pulseRef.current < 0.0005) pulseRef.current = 0
    const audioEnergy = audioEnergyRef.current

    // Autonomous sun-like turbulent agitation ("halchal"): triggers ~0.65s after planet arrives,
    // runs for ~1.75s, then repeats gracefully every ~8.5s while resting in the hero
    if (activeReveal >= 0.95 && arrivalElapsedRef.current === null) {
      arrivalElapsedRef.current = elapsed
      nextSurgeAtRef.current = elapsed + 0.65
    }
    let surgeTarget = 0
    if (arrivalElapsedRef.current !== null && inViewRef.current && sc.phase1 < 0.15) {
      if (surgeStartRef.current === null && elapsed >= nextSurgeAtRef.current) {
        surgeStartRef.current = elapsed
        nextSurgeAtRef.current = elapsed + 8.5
      }
      if (surgeStartRef.current !== null) {
        const surgeDuration = 1.75
        const t = (elapsed - surgeStartRef.current) / surgeDuration
        if (t >= 1) {
          surgeStartRef.current = null
          surgeTarget = 0
        } else {
          surgeTarget = Math.pow(Math.sin(t * Math.PI), 1.15)
        }
      }
    }
    solarSurgeRef.current = THREE.MathUtils.damp(solarSurgeRef.current, surgeTarget, 7.5, delta)
    if (surgeTarget === 0 && solarSurgeRef.current < 0.0005) solarSurgeRef.current = 0

    // Slow, continuous rotation on shell + energetic solar-surge spin + counter-rotating internal lattices
    const solarBoost = solarSurgeRef.current * calmScroll
    const rotBoost = 1 + hoverStrengthRef.current * 0.35 + audioEnergy * 0.4 + solarBoost * 5.2
    shellMesh.rotation.y += delta * 0.11 * rotBoost
    shellMesh.rotation.x = Math.sin(elapsed * 0.24) * 0.09 + state.pointer.y * 0.1 + Math.sin(elapsed * 3.4) * 0.12 * solarBoost
    shellMesh.rotation.z = Math.cos(elapsed * 0.18) * 0.035 - state.pointer.x * 0.07 + Math.cos(elapsed * 2.9) * 0.08 * solarBoost
    if (backShellMeshRef.current) {
      backShellMeshRef.current.rotation.copy(shellMesh.rotation)
    }

    if (outerLatticeRef.current) {
      outerLatticeRef.current.rotation.y += delta * 0.16 * rotBoost
      outerLatticeRef.current.rotation.x += delta * 0.05
    }
    if (innerLatticeRef.current) {
      innerLatticeRef.current.rotation.y -= delta * 0.22 * rotBoost
      innerLatticeRef.current.rotation.z += delta * 0.08
    }
    if (nodesRef.current && outerLatticeRef.current) {
      nodesRef.current.rotation.copy(outerLatticeRef.current.rotation)
    }

    const loopPulse = isLoopCondensing
      ? Math.sin(THREE.MathUtils.clamp((lp - 0.36) / 0.46, 0, 1) * Math.PI) * 0.72
      : 0
    const totalPulse = Math.max(pulseRef.current, p.condenseFlash * 0.85, loopPulse) * calmScroll
    const scrollDarken = isLoopCondensing ? 0 : THREE.MathUtils.smoothstep(sc.phase2, 0.28, 0.95)
    const shellAlpha = THREE.MathUtils.smoothstep(activeReveal, 0.0, 0.22)
    const planetReveal = THREE.MathUtils.smoothstep(activeReveal, 0.02, 0.96)
    const latticeAlpha = THREE.MathUtils.smoothstep(activeReveal, 0.32, 0.96) * (1 - scrollDarken)

    const updateShellUniforms = (mat: THREE.ShaderMaterial | null) => {
      if (!mat) return
      mat.uniforms.uTime.value = elapsed
      mat.uniforms.uRevealAlpha.value = shellAlpha
      mat.uniforms.uPlanetReveal.value = planetReveal
      mat.uniforms.uHoverStrength.value = hoverStrengthRef.current
      mat.uniforms.uHoverPoint.value.copy(hoverPointLocalRef.current)
      mat.uniforms.uHoverSpeed.value = hoverSpeedRef.current
      mat.uniforms.uPulse.value = totalPulse
      mat.uniforms.uSolarSurge.value = solarBoost
      mat.uniforms.uScrollDarken.value = scrollDarken
      mat.uniforms.uAudioEnergy.value = audioEnergy * calmScroll
    }

    updateShellUniforms(outerMatRef.current)
    updateShellUniforms(backMatRef.current)

    const updateLatticeUniforms = (mat: THREE.ShaderMaterial | null, breathBase: number) => {
      if (!mat) return
      mat.uniforms.uTime.value = elapsed
      mat.uniforms.uRevealAlpha.value = latticeAlpha
      mat.uniforms.uHoverStrength.value = Math.max(hoverStrengthRef.current, solarBoost * 0.85)
      mat.uniforms.uAudioEnergy.value = audioEnergy
      mat.uniforms.uPulse.value = Math.max(totalPulse, solarBoost * 0.65)
      mat.uniforms.uBreathScale.value = breathBase + Math.sin(elapsed * 1.9) * 0.015 + audioEnergy * 0.04 + solarBoost * 0.03
    }

    updateLatticeUniforms(outerLatticeMatRef.current, 1.0)
    updateLatticeUniforms(innerLatticeMatRef.current, 1.0)

    if (nodesMatRef.current) {
      nodesMatRef.current.opacity = latticeAlpha * (hoverStrengthRef.current * 0.24 + solarBoost * 0.22 + audioEnergy * 0.18)
    }
  })

  return (
    <group ref={rootGroupRef} position={[0, 0.04, 0]} visible={false}>
      {/* Back wall of translucent obsidian shell for deep internal glass refraction */}
      <mesh ref={backShellMeshRef} geometry={backShellGeo} renderOrder={1}>
        <shaderMaterial ref={backMatRef} args={[backShellArgs]} />
      </mesh>

      {/* Deep counter-rotating inner icosahedron wireframe core */}
      <mesh ref={innerLatticeRef} geometry={innerCoreLatticeGeo} renderOrder={2}>
        <shaderMaterial ref={innerLatticeMatRef} args={[innerLatticeArgs]} />
      </mesh>

      {/* Primary internal glowing wireframe icosahedron / triangle lattice */}
      <mesh ref={outerLatticeRef} geometry={outerLatticeGeo} renderOrder={3}>
        <shaderMaterial ref={outerLatticeMatRef} args={[outerLatticeArgs]} />
      </mesh>

      {/* Subtle luminous vertex nodes along the internal triangle lattice */}
      <points ref={nodesRef} geometry={latticeNodesGeo} renderOrder={3}>
        <pointsMaterial
          ref={nodesMatRef}
          size={0.036}
          color="#f4f4f5"
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Outer glossy dark-obsidian shell with micro-dots, rim highlights & Simplex displacement */}
      <mesh ref={shellMeshRef} geometry={outerShellGeo} renderOrder={4}>
        <shaderMaterial ref={outerMatRef} args={[outerShellArgs]} />
      </mesh>
    </group>
  )
}
