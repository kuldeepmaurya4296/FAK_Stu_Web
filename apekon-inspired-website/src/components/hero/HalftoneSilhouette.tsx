import { useFrame } from '@react-three/fiber'
import type { MutableRefObject } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  IMAGE_BUST_FRAGMENT_SHADER,
  IMAGE_BUST_VERTEX_SHADER,
  IMAGE_PARTICLE_FRAGMENT_SHADER,
  IMAGE_PARTICLE_VERTEX_SHADER,
} from './halftoneShaders'
import type { ImplosionProgressRef } from './TriangleImplosion'

export type SphereScreenState = {
  cx: number
  cy: number
  radiusPx: number
  visible: boolean
  hovering: boolean
}

export type SphereProjectionUpdate = (state: SphereScreenState & { ndcX: number; ndcY: number }) => void

export type ScrollStageRef = MutableRefObject<{
  phase1: number
  phase2: number
  phase3: number
  sphereScale: number
  expand: number
}>

const PLANE_H = 3.92
const PLANE_W = PLANE_H * (320 / 392)
const BUST_LOCAL_Y = -0.32

type LoadedSpriteAssets = {
  texture: THREE.Texture
  leftGeo: THREE.BufferGeometry
  rightGeo: THREE.BufferGeometry
}

type SampleCoord = {
  x: number
  y: number
  r: number
  g: number
  b: number
  a: number
}

type SideHoverState = {
  strength: number
  speed: number
  point: THREE.Vector2
  trail: THREE.Vector2
  last: THREE.Vector2
  hasPrev: boolean
}

function hashSeed(index: number, salt: number): number {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function buildSideGeometry(samples: SampleCoord[], side: -1 | 1): THREE.BufferGeometry {
  const count = samples.length
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const alphas = new Float32Array(count)
  const sideAttr = new Float32Array(count)
  const seed = new Float32Array(count * 2)

  for (let i = 0; i < count; i += 1) {
    const s = samples[i]
    positions[i * 3] = side < 0 ? s.x : -s.x
    positions[i * 3 + 1] = s.y
    positions[i * 3 + 2] = 0.03 + hashSeed(i, 4.1 + side) * 0.06
    colors[i * 3] = s.r
    colors[i * 3 + 1] = s.g
    colors[i * 3 + 2] = s.b
    alphas[i] = s.a
    sideAttr[i] = side
    seed[i * 2] = hashSeed(i, 1.37)
    seed[i * 2 + 1] = hashSeed(i, 7.91) * Math.PI * 2
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geo.setAttribute('aPixelAlpha', new THREE.BufferAttribute(alphas, 1))
  geo.setAttribute('aSide', new THREE.BufferAttribute(sideAttr, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2))
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 7.0)
  return geo
}

function buildSpriteParticleGeometries(img: HTMLImageElement): {
  leftGeo: THREE.BufferGeometry
  rightGeo: THREE.BufferGeometry
} {
  const sampleW = 116
  const sampleH = 142
  const canvas = document.createElement('canvas')
  canvas.width = sampleW
  canvas.height = sampleH
  const ctx = canvas.getContext('2d')
  const samples: SampleCoord[] = []

  if (ctx) {
    ctx.drawImage(img, 0, 0, sampleW, sampleH)
    const data = ctx.getImageData(0, 0, sampleW, sampleH).data
    for (let py = 0; py < sampleH; py += 1) {
      for (let px = 0; px < sampleW; px += 1) {
        const i = (py * sampleW + px) * 4
        const a = data[i + 3] / 255
        if (a < 0.14) continue

        const nx = px / (sampleW - 1) - 0.5
        const ny = 0.5 - py / (sampleH - 1)
        samples.push({
          x: nx * PLANE_W,
          y: ny * PLANE_H,
          r: data[i] / 255,
          g: data[i + 1] / 255,
          b: data[i + 2] / 255,
          a,
        })
      }
    }
  }

  return {
    leftGeo: buildSideGeometry(samples, -1),
    rightGeo: buildSideGeometry(samples, 1),
  }
}

function createSpritePlaneArgs(mirror: number) {
  return {
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uMirror: { value: mirror },
      uReveal: { value: 0 },
      uExpand: { value: 0 },
      uCalmScroll: { value: 1 },
      uLocalHoverPoint: { value: new THREE.Vector2(99, 99) },
      uHoverStrength: { value: 0 },
      uPulse: { value: 0 },
      uAudioEnergy: { value: 0 },
    },
    vertexShader: IMAGE_BUST_VERTEX_SHADER,
    fragmentShader: IMAGE_BUST_FRAGMENT_SHADER,
  }
}

function createParticleArgs() {
  return {
    transparent: true,
    depthWrite: false,
    depthTest: true,
    uniforms: {
      uTime: { value: 0 },
      uSideOffset: { value: 2.6 },
      uViewportHeight: { value: 900 },
      uDpr: { value: 1 },
      uReveal: { value: 0 },
      uCondenseFlash: { value: 0 },
      uExpand: { value: 0 },
      uCalmScroll: { value: 1 },
      uHoverLocal: { value: new THREE.Vector2(99, 99) },
      uTrailLocal: { value: new THREE.Vector2(99, 99) },
      uHoverStrength: { value: 0 },
      uHoverSpeed: { value: 0 },
      uPulse: { value: 0 },
      uAudioEnergy: { value: 0 },
    },
    vertexShader: IMAGE_PARTICLE_VERTEX_SHADER,
    fragmentShader: IMAGE_PARTICLE_FRAGMENT_SHADER,
  }
}

function updateSideHoverTrack(
  hs: SideHoverState,
  inside: boolean,
  lx: number,
  hy: number,
  delta: number,
) {
  if (inside) {
    if (hs.strength < 0.02) {
      hs.point.set(lx, hy)
      hs.trail.set(lx, hy)
    }
    if (hs.hasPrev) {
      const mv = Math.hypot(lx - hs.last.x, hy - hs.last.y)
      const spd = Math.min(1.6, (mv / Math.max(0.008, delta)) * 0.16)
      hs.speed = THREE.MathUtils.damp(hs.speed, spd, 7.0, delta)
    }
    hs.last.set(lx, hy)
    hs.hasPrev = true
    hs.point.lerp(hs.last, 1 - Math.exp(-20 * delta))
    hs.trail.lerp(hs.last, 1 - Math.exp(-6 * delta))
    return
  }

  hs.hasPrev = false
  hs.speed = THREE.MathUtils.damp(hs.speed, 0, 4.0, delta)
  hs.trail.lerp(hs.point, 1 - Math.exp(-5 * delta))
}

function syncFigureUniforms(
  planeMat: THREE.ShaderMaterial | null,
  dotsMat: THREE.ShaderMaterial | null,
  texture: THREE.Texture,
  hs: SideHoverState,
  shared: {
    elapsed: number
    activeReveal: number
    effExpand: number
    calmScroll: number
    totalPulse: number
    audioEnergy: number
    sideOffset: number
    viewH: number
    dpr: number
    condenseFlash: number
  },
) {
  if (planeMat) {
    const u = planeMat.uniforms
    u.uTexture.value = texture
    u.uTime.value = shared.elapsed
    u.uReveal.value = shared.activeReveal
    u.uExpand.value = shared.effExpand
    u.uCalmScroll.value = shared.calmScroll
    u.uLocalHoverPoint.value.copy(hs.point)
    u.uHoverStrength.value = hs.strength
    u.uPulse.value = shared.totalPulse
    u.uAudioEnergy.value = shared.audioEnergy * shared.calmScroll
  }

  if (dotsMat) {
    const u = dotsMat.uniforms
    u.uTime.value = shared.elapsed
    u.uSideOffset.value = shared.sideOffset
    u.uViewportHeight.value = shared.viewH > 0 ? shared.viewH : 900
    u.uDpr.value = shared.dpr
    u.uReveal.value = shared.activeReveal
    u.uCondenseFlash.value = shared.condenseFlash * shared.calmScroll
    u.uExpand.value = shared.effExpand
    u.uCalmScroll.value = shared.calmScroll
    u.uHoverLocal.value.copy(hs.point)
    u.uTrailLocal.value.copy(hs.trail)
    u.uHoverStrength.value = hs.strength
    u.uHoverSpeed.value = hs.speed
    u.uPulse.value = shared.totalPulse
    u.uAudioEnergy.value = shared.audioEnergy * shared.calmScroll
  }
}

export function HalftoneSilhouette({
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
  const bustGroupRef = useRef<THREE.Group>(null)
  const leftFigureRef = useRef<THREE.Group>(null)
  const rightFigureRef = useRef<THREE.Group>(null)
  const leftMatRef = useRef<THREE.ShaderMaterial>(null)
  const rightMatRef = useRef<THREE.ShaderMaterial>(null)
  const leftDotsMatRef = useRef<THREE.ShaderMaterial>(null)
  const rightDotsMatRef = useRef<THREE.ShaderMaterial>(null)

  const [spriteAssets, setSpriteAssets] = useState<LoadedSpriteAssets | null>(null)

  useEffect(() => {
    let active = true
    const base = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/'
    const spriteUrl = `${base.endsWith('/') ? base : `${base}/`}images/hero-bust-sprite.png`

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!active) return
      const tex = new THREE.Texture(img)
      tex.colorSpace = THREE.NoColorSpace
      tex.generateMipmaps = true
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.needsUpdate = true

      const { leftGeo, rightGeo } = buildSpriteParticleGeometries(img)
      setSpriteAssets({ texture: tex, leftGeo, rightGeo })
    }
    img.src = spriteUrl

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!spriteAssets) return undefined
    return () => {
      spriteAssets.texture.dispose()
      spriteAssets.leftGeo.dispose()
      spriteAssets.rightGeo.dispose()
    }
  }, [spriteAssets])

  const planeGeo = useMemo(() => new THREE.PlaneGeometry(PLANE_W, PLANE_H, 48, 60), [])
  const leftPlaneArgs = useMemo(() => createSpritePlaneArgs(0), [])
  const rightPlaneArgs = useMemo(() => createSpritePlaneArgs(1), [])
  const leftParticleArgs = useMemo(() => createParticleArgs(), [])
  const rightParticleArgs = useMemo(() => createParticleArgs(), [])

  useEffect(
    () => () => {
      planeGeo.dispose()
      leftMatRef.current?.dispose()
      rightMatRef.current?.dispose()
      leftDotsMatRef.current?.dispose()
      rightDotsMatRef.current?.dispose()
    },
    [planeGeo],
  )

  const inViewRef = useRef(inView)
  const loopActiveRef = useRef(loopActive)
  const wasProjectedVisibleRef = useRef(false)

  useEffect(() => {
    inViewRef.current = inView
  }, [inView])

  useEffect(() => {
    loopActiveRef.current = loopActive
  }, [loopActive])

  const hoverStateRef = useRef<{ left: SideHoverState; right: SideHoverState }>({
    left: {
      strength: 0,
      speed: 0,
      point: new THREE.Vector2(99, 99),
      trail: new THREE.Vector2(99, 99),
      last: new THREE.Vector2(),
      hasPrev: false,
    },
    right: {
      strength: 0,
      speed: 0,
      point: new THREE.Vector2(99, 99),
      trail: new THREE.Vector2(99, 99),
      last: new THREE.Vector2(),
      hasPrev: false,
    },
  })
  const isHoveringRef = useRef(false)
  const pulseRef = useRef(0)
  const prevSoundRef = useRef(soundOn)

  const pointerWindowRef = useRef({
    x: 0,
    y: 0,
    nx: 0,
    ny: 0,
    smoothNx: 0,
    smoothNy: 0,
    active: false,
    overHud: false,
    isTouch: typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches,
  })
  const latestDualProjRef = useRef({
    leftCx: 0,
    leftCy: 0,
    rightCx: 0,
    rightCy: 0,
    radiusPx: 140,
    visible: false,
  })
  const scratchRef = useRef({
    ndc: new THREE.Vector2(),
    worldCenter: new THREE.Vector3(),
    leftCenterWorld: new THREE.Vector3(),
    rightCenterWorld: new THREE.Vector3(),
    leftQuat: new THREE.Quaternion(),
    rightQuat: new THREE.Quaternion(),
    figureNormal: new THREE.Vector3(),
    edgeWorld: new THREE.Vector3(),
    cameraRight: new THREE.Vector3(),
    hitWorld: new THREE.Vector3(),
    hitLocal: new THREE.Vector3(),
    proxPlane: new THREE.Plane(),
    projectedCenter: new THREE.Vector3(),
    projectedLeft: new THREE.Vector3(),
    projectedRight: new THREE.Vector3(),
    projectedEdge: new THREE.Vector3(),
  })

  useEffect(() => {
    if (prevSoundRef.current !== soundOn) {
      prevSoundRef.current = soundOn
      pulseRef.current = Math.max(pulseRef.current, 0.8)
    }
  }, [soundOn])

  useEffect(() => {
    let downPos: { x: number; y: number } | null = null
    const coarseMq = window.matchMedia('(hover: none), (pointer: coarse)')

    const syncTouchMode = () => {
      pointerWindowRef.current.isTouch = coarseMq.matches
      if (coarseMq.matches) {
        pointerWindowRef.current.nx = 0
        pointerWindowRef.current.ny = 0
        pointerWindowRef.current.active = false
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || coarseMq.matches) {
        pointerWindowRef.current.isTouch = true
        pointerWindowRef.current.active = false
        pointerWindowRef.current.nx = 0
        pointerWindowRef.current.ny = 0
        return
      }
      pointerWindowRef.current.isTouch = false
      const w = Math.max(1, window.innerWidth)
      const h = Math.max(1, window.innerHeight)
      const overHud =
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, nav, .menu-panel') !== null
      pointerWindowRef.current.x = event.clientX
      pointerWindowRef.current.y = event.clientY
      pointerWindowRef.current.nx = THREE.MathUtils.clamp((event.clientX / w) * 2 - 1, -1, 1)
      pointerWindowRef.current.ny = THREE.MathUtils.clamp((event.clientY / h) * 2 - 1, -1, 1)
      pointerWindowRef.current.active = true
      pointerWindowRef.current.overHud = overHud
    }

    const onPointerLeave = () => {
      pointerWindowRef.current.active = false
      pointerWindowRef.current.nx = 0
      pointerWindowRef.current.ny = 0
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        pointerWindowRef.current.isTouch = true
        return
      }
      if (event.button !== 0) return
      if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, nav, .menu-panel')) {
        downPos = null
        return
      }
      downPos = { x: event.clientX, y: event.clientY }
    }

    const onPointerUp = (event: PointerEvent) => {
      if (!downPos || event.button !== 0 || event.pointerType === 'touch') return
      const moved = Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y)
      downPos = null
      if (moved > 8 || !inViewRef.current) return
      if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, nav, .menu-panel')) return
      const proj = latestDualProjRef.current
      const distLeft = Math.hypot(event.clientX - proj.leftCx, event.clientY - proj.leftCy)
      const distRight = Math.hypot(event.clientX - proj.rightCx, event.clientY - proj.rightCy)
      const nearEither = proj.visible && (distLeft <= proj.radiusPx || distRight <= proj.radiusPx)
      if ((isHoveringRef.current || nearEither) && progressRef.current.sphereReveal > 0.35) {
        pulseRef.current = 1.0
        onTogglePlay()
      }
    }

    coarseMq.addEventListener('change', syncTouchMode)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })

    return () => {
      coarseMq.removeEventListener('change', syncTouchMode)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [onTogglePlay, progressRef])

  useFrame((state, rawDelta) => {
    const group = rootGroupRef.current
    const bustGroup = bustGroupRef.current
    const leftFigure = leftFigureRef.current
    const rightFigure = rightFigureRef.current
    if (!group || !bustGroup || !leftFigure || !rightFigure || !spriteAssets) return

    if (!inViewRef.current) {
      group.visible = false
      isHoveringRef.current = false
      hoverStateRef.current.left.strength = 0
      hoverStateRef.current.right.strength = 0
      latestDualProjRef.current.visible = false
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

    const loopReveal = isLoopCondensing ? THREE.MathUtils.smoothstep(lp, 0.28, 0.84) : 0
    const activeReveal = isLoopCondensing
      ? loopReveal
      : Math.max(reveal, sc.phase1 > 0.02 || sc.phase2 > 0.02 || sc.expand > 0.02 ? 1 : 0)

    const effExpand = isLoopCondensing ? 0 : sc.expand
    const renderVisible = inViewRef.current && (isLoopCondensing || effExpand < 0.995)
    const visible = activeReveal > 0.005 && renderVisible
    group.visible = renderVisible

    const viewW = state.size.width
    const viewH = state.size.height
    const aspect = viewH > 0 ? viewW / viewH : 16 / 9
    const portraitFactor = viewW > 0 && viewH > 0 ? THREE.MathUtils.clamp(aspect / 0.92, 0.44, 1) : 1
    const calmScroll = isLoopCondensing
      ? THREE.MathUtils.smoothstep(lp, 0.55, 0.95)
      : 1 - THREE.MathUtils.smoothstep(sc.phase1, 0.1, 0.85)
    const portraitDrop = -(1 - portraitFactor) * 1.1 * calmScroll * (1 - THREE.MathUtils.smoothstep(effExpand, 0.05, 0.45))

    const easedReveal = 1 - Math.pow(1 - activeReveal, 3)
    const baseScale = activeReveal <= 0 ? 0.001 : 0.95 + 0.05 * easedReveal
    const portraitScale = THREE.MathUtils.lerp(portraitFactor, 1, THREE.MathUtils.smoothstep(effExpand, 0.1, 0.6))
    const scrollScale = 1 + Math.pow(effExpand, 1.32) * 1.75
    const scaleCurve = baseScale * portraitScale * scrollScale
    group.position.set(0, portraitDrop, 0)
    group.scale.setScalar(activeReveal <= 0.005 ? 0.001 : scaleCurve)

    // Symmetrical edge alignment with smooth opposite depth parallax & slight 3D tilt (touch falls back to serene float)
    const halfWorldW = 2.303 * aspect
    const sideOffset = THREE.MathUtils.clamp((halfWorldW / Math.max(0.45, portraitScale)) * 0.635, 1.28, 2.72)
    const activeSideOffset = THREE.MathUtils.lerp(sideOffset, sideOffset * 0.16, THREE.MathUtils.smoothstep(effExpand, 0, 0.44))

    const pw = pointerWindowRef.current
    const paraLerp = 1 - Math.exp(-5.5 * delta)
    pw.smoothNx += ((pw.isTouch ? 0 : pw.nx) - pw.smoothNx) * paraLerp
    pw.smoothNy += ((pw.isTouch ? 0 : pw.ny) - pw.smoothNy) * paraLerp

    const paraWeight = calmScroll * (1 - THREE.MathUtils.smoothstep(effExpand, 0.0, 0.35))
    const paraX = -pw.smoothNx * 0.16 * paraWeight
    const paraY = -pw.smoothNy * 0.105 * paraWeight

    const floatAmp = pw.isTouch ? 0.034 : 0.020
    const leftIdleY = Math.sin(elapsed * 0.88) * floatAmp * paraWeight
    const rightIdleY = Math.sin(elapsed * 0.88 + (pw.isTouch ? 0.9 : 0.35)) * floatAmp * paraWeight
    const touchYaw = pw.isTouch ? Math.sin(elapsed * 0.55) * 0.038 : 0
    const touchPitch = pw.isTouch ? Math.cos(elapsed * 0.48) * 0.024 : 0

    leftFigure.position.set(
      -activeSideOffset + paraX,
      BUST_LOCAL_Y + paraY + leftIdleY,
      (-pw.smoothNx * 0.11 + pw.smoothNy * 0.03) * paraWeight,
    )
    leftFigure.rotation.set(
      (-pw.smoothNy * 0.075 + touchPitch) * paraWeight,
      (0.045 + pw.smoothNx * 0.11 + touchYaw) * paraWeight,
      (-pw.smoothNx * 0.022) * paraWeight,
    )

    rightFigure.position.set(
      activeSideOffset + paraX,
      BUST_LOCAL_Y + paraY + rightIdleY,
      (pw.smoothNx * 0.11 - pw.smoothNy * 0.03) * paraWeight,
    )
    rightFigure.rotation.set(
      (-pw.smoothNy * 0.075 - touchPitch) * paraWeight,
      (-0.045 + pw.smoothNx * 0.11 - touchYaw) * paraWeight,
      (-pw.smoothNx * 0.022) * paraWeight,
    )

    group.updateMatrixWorld()
    group.getWorldPosition(s.worldCenter)
    leftFigure.getWorldPosition(s.leftCenterWorld)
    rightFigure.getWorldPosition(s.rightCenterWorld)
    leftFigure.getWorldQuaternion(s.leftQuat)
    rightFigure.getWorldQuaternion(s.rightQuat)
    s.cameraRight.set(1, 0, 0).applyQuaternion(state.camera.quaternion)
    s.edgeWorld.copy(s.leftCenterWorld).addScaledVector(s.cameraRight, 0.92 * scaleCurve)

    s.projectedCenter.copy(s.worldCenter).project(state.camera)
    s.projectedLeft.copy(s.leftCenterWorld).project(state.camera)
    s.projectedRight.copy(s.rightCenterWorld).project(state.camera)
    s.projectedEdge.copy(s.edgeWorld).project(state.camera)

    const leftCx = (s.projectedLeft.x * 0.5 + 0.5) * viewW
    const leftCy = (-s.projectedLeft.y * 0.5 + 0.5) * viewH
    const rightCx = (s.projectedRight.x * 0.5 + 0.5) * viewW
    const rightCy = (-s.projectedRight.y * 0.5 + 0.5) * viewH
    const radiusPx = Math.hypot(
      (s.projectedEdge.x - s.projectedLeft.x) * 0.5 * viewW,
      (s.projectedEdge.y - s.projectedLeft.y) * 0.5 * viewH,
    )

    let leftTargetStrength = 0
    let rightTargetStrength = 0
    let activeTargetCx = (s.projectedCenter.x * 0.5 + 0.5) * viewW
    let activeTargetCy = (-s.projectedCenter.y * 0.5 + 0.5) * viewH
    const hs = hoverStateRef.current

    if (
      visible &&
      activeReveal > 0.35 &&
      (isLoopCondensing || sc.phase2 < 0.2) &&
      pw.active &&
      !pw.isTouch &&
      !pw.overHud &&
      viewW > 0 &&
      viewH > 0 &&
      pw.x >= 0 &&
      pw.x <= viewW &&
      pw.y >= 0 &&
      pw.y <= viewH
    ) {
      const distLeftPx = Math.hypot(pw.x - leftCx, pw.y - leftCy)
      const distRightPx = Math.hypot(pw.x - rightCx, pw.y - rightCy)
      if (distLeftPx <= distRightPx) {
        activeTargetCx = leftCx
        activeTargetCy = leftCy
      } else {
        activeTargetCx = rightCx
        activeTargetCy = rightCy
      }

      s.ndc.set((pw.x / viewW) * 2 - 1, -(pw.y / viewH) * 2 + 1)
      state.raycaster.setFromCamera(s.ndc, state.camera)

      // Exact per-figure tilted local plane intersection for zero parallax cursor drift
      s.figureNormal.set(0, 0, 1).applyQuaternion(s.leftQuat)
      s.proxPlane.setFromNormalAndCoplanarPoint(s.figureNormal, s.leftCenterWorld)
      if (state.raycaster.ray.intersectPlane(s.proxPlane, s.hitWorld)) {
        s.hitLocal.copy(s.hitWorld)
        leftFigure.worldToLocal(s.hitLocal)
        const ellipL = Math.hypot(s.hitLocal.x / 1.22, s.hitLocal.y / 1.76)
        const insideL = ellipL <= 1.14
        if (insideL) leftTargetStrength = THREE.MathUtils.clamp(1.08 - ellipL * 0.14, 0.72, 1.0)
        updateSideHoverTrack(hs.left, insideL, s.hitLocal.x, s.hitLocal.y, delta)
      }

      s.figureNormal.set(0, 0, 1).applyQuaternion(s.rightQuat)
      s.proxPlane.setFromNormalAndCoplanarPoint(s.figureNormal, s.rightCenterWorld)
      if (state.raycaster.ray.intersectPlane(s.proxPlane, s.hitWorld)) {
        s.hitLocal.copy(s.hitWorld)
        rightFigure.worldToLocal(s.hitLocal)
        const ellipR = Math.hypot(s.hitLocal.x / 1.22, s.hitLocal.y / 1.76)
        const insideR = ellipR <= 1.14
        if (insideR) rightTargetStrength = THREE.MathUtils.clamp(1.08 - ellipR * 0.14, 0.72, 1.0)
        updateSideHoverTrack(hs.right, insideR, s.hitLocal.x, s.hitLocal.y, delta)
      }
    } else {
      updateSideHoverTrack(hs.left, false, 99, 99, delta)
      updateSideHoverTrack(hs.right, false, 99, 99, delta)
    }

    hs.left.strength = THREE.MathUtils.damp(
      hs.left.strength,
      leftTargetStrength * calmScroll,
      leftTargetStrength > 0.05 ? 9.5 : 3.2,
      delta,
    )
    hs.right.strength = THREE.MathUtils.damp(
      hs.right.strength,
      rightTargetStrength * calmScroll,
      rightTargetStrength > 0.05 ? 9.5 : 3.2,
      delta,
    )
    if (leftTargetStrength === 0 && hs.left.strength < 0.0005) hs.left.strength = 0
    if (rightTargetStrength === 0 && hs.right.strength < 0.0005) hs.right.strength = 0

    const hovering = leftTargetStrength > 0.1 || rightTargetStrength > 0.1
    isHoveringRef.current = hovering

    const projectedVisible = visible && activeReveal > 0.45 && (isLoopCondensing || sc.phase2 < 0.25)
    wasProjectedVisibleRef.current = projectedVisible
    latestDualProjRef.current = { leftCx, leftCy, rightCx, rightCy, radiusPx, visible: projectedVisible }
    onProjectionUpdate({
      cx: activeTargetCx,
      cy: activeTargetCy,
      radiusPx,
      visible: projectedVisible,
      hovering,
      ndcX: s.projectedCenter.x * 0.5 + 0.5,
      ndcY: s.projectedCenter.y * 0.5 + 0.5,
    })

    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 3.2, delta)
    if (pulseRef.current < 0.0005) pulseRef.current = 0
    const audioEnergy = audioEnergyRef.current

    const loopPulse = isLoopCondensing
      ? Math.sin(THREE.MathUtils.clamp((lp - 0.36) / 0.46, 0, 1) * Math.PI) * 0.72
      : 0
    const totalPulse = Math.max(pulseRef.current, p.condenseFlash * 0.85, loopPulse) * calmScroll

    const shared = {
      elapsed,
      activeReveal,
      effExpand,
      calmScroll,
      totalPulse,
      audioEnergy,
      sideOffset,
      viewH,
      dpr: state.viewport.dpr,
      condenseFlash: p.condenseFlash,
    }
    syncFigureUniforms(leftMatRef.current, leftDotsMatRef.current, spriteAssets.texture, hs.left, shared)
    syncFigureUniforms(rightMatRef.current, rightDotsMatRef.current, spriteAssets.texture, hs.right, shared)
  })

  return (
    <group ref={rootGroupRef} position={[0, 0, 0]} visible={false}>
      <group ref={bustGroupRef}>
        <group ref={leftFigureRef} position={[-2.6, BUST_LOCAL_Y, 0]}>
          <mesh geometry={planeGeo} frustumCulled={false} renderOrder={3}>
            <shaderMaterial ref={leftMatRef} args={[leftPlaneArgs]} />
          </mesh>
          {spriteAssets && (
            <points geometry={spriteAssets.leftGeo} frustumCulled={false} renderOrder={4}>
              <shaderMaterial ref={leftDotsMatRef} args={[leftParticleArgs]} />
            </points>
          )}
        </group>

        <group ref={rightFigureRef} position={[2.6, BUST_LOCAL_Y, 0]}>
          <mesh geometry={planeGeo} frustumCulled={false} renderOrder={3}>
            <shaderMaterial ref={rightMatRef} args={[rightPlaneArgs]} />
          </mesh>
          {spriteAssets && (
            <points geometry={spriteAssets.rightGeo} frustumCulled={false} renderOrder={4}>
              <shaderMaterial ref={rightDotsMatRef} args={[rightParticleArgs]} />
            </points>
          )}
        </group>
      </group>
    </group>
  )
}
