import { Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'

/**
 * Large rising dark micro-dotted wireframe 3D sphere for footer phases (0-60%),
 * culled off-screen via `inView`.
 */
function FooterDottedSphere({
  inView,
  scrollRef,
  loopScrollRef,
  reduceMotion,
}: {
  inView: boolean
  scrollRef: MutableRefObject<number>
  loopScrollRef?: MutableRefObject<number>
  reduceMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)

  const dotPositions = useMemo(() => {
    const count = 1600
    const positions = new Float32Array(count * 3)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const radius = 1.918
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      positions[i * 3] = Math.cos(theta) * r * radius
      positions[i * 3 + 1] = y * radius
      positions[i * 3 + 2] = Math.sin(theta) * r * radius
    }
    return positions
  }, [])

  useFrame((state) => {
    const g = groupRef.current
    if (!inView || !g) return

    const s = reduceMotion ? 1 : scrollRef.current
    const lp = reduceMotion || !loopScrollRef ? 0 : loopScrollRef.current
    const riseT = Math.min(1, s / 0.35)
    const riseEased = 1 - Math.pow(1 - riseT, 3)
    const settleT = Math.min(1, Math.max(0, (s - 0.35) / 0.3))
    const settleEased = settleT * settleT * (3 - 2 * settleT)

    const baseY = -4.35 + riseEased * 2.75 - settleEased * 0.68
    const morphT = Math.min(1, Math.max(0, lp / 0.65))
    const morphEased = morphT * morphT * (3 - 2 * morphT)

    // Smoothly lift and condense from lower margin back into exact centered Hero sphere (y=0.04, r=0.92)
    g.position.y = baseY + (0.04 - baseY) * morphEased
    g.scale.setScalar(1 + (0.486 - 1) * morphEased)
    g.rotation.y = state.clock.elapsedTime * 0.085 + s * 0.65 + morphEased * 0.9
    g.rotation.x = 0.14 * (1 - morphEased) + Math.sin(state.clock.elapsedTime * 0.25) * 0.04
    g.visible = lp < 0.72
  })

  return (
    <group ref={groupRef} position={[0, -4.35, -0.35]}>
      <mesh>
        <sphereGeometry args={[1.89, 44, 44]} />
        <meshStandardMaterial
          color="#060608"
          roughness={0.32}
          metalness={0.45}
          envMapIntensity={0.95}
        />
      </mesh>

      <mesh>
        <icosahedronGeometry args={[1.9, 3]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.13} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dotPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.017}
          color="#d8dde8"
          transparent
          opacity={0.44}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  )
}

/**
 * Glossy liquid-chrome metallic 3D 'A' emblem emerging above the footer sphere crest.
 */
function LiquidChromeEmblem({
  inView,
  scrollRef,
  loopScrollRef,
  reduceMotion,
}: {
  inView: boolean
  scrollRef: MutableRefObject<number>
  loopScrollRef?: MutableRefObject<number>
  reduceMotion: boolean
}) {
  const emblemRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const outer = new THREE.Shape()
    outer.moveTo(0, 0.94)
    outer.quadraticCurveTo(0.15, 0.94, 0.25, 0.7)
    outer.lineTo(0.84, -0.78)
    outer.quadraticCurveTo(0.87, -0.88, 0.74, -0.88)
    outer.lineTo(0.41, -0.88)
    outer.quadraticCurveTo(0.31, -0.88, 0.26, -0.74)
    outer.lineTo(0.14, -0.38)
    outer.lineTo(-0.14, -0.38)
    outer.lineTo(-0.26, -0.74)
    outer.quadraticCurveTo(-0.31, -0.88, -0.41, -0.88)
    outer.lineTo(-0.74, -0.88)
    outer.quadraticCurveTo(-0.87, -0.88, -0.84, -0.78)
    outer.lineTo(-0.25, 0.7)
    outer.quadraticCurveTo(-0.15, 0.94, 0, 0.94)

    const portal = new THREE.Path()
    portal.moveTo(0, 0.36)
    portal.lineTo(0.16, -0.1)
    portal.lineTo(-0.16, -0.1)
    portal.closePath()
    outer.holes.push(portal)

    const extrude = new THREE.ExtrudeGeometry(outer, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.052,
      bevelThickness: 0.068,
      curveSegments: 24,
    })
    extrude.center()
    return extrude
  }, [])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state) => {
    const mesh = emblemRef.current
    if (!inView || !mesh) return

    const s = reduceMotion ? 1 : scrollRef.current
    const lp = reduceMotion || !loopScrollRef ? 0 : loopScrollRef.current
    const emergeT = Math.min(1, Math.max(0, (s - 0.16) / 0.44))
    const eased = 1 - Math.pow(1 - emergeT, 3)

    const hoverFloat = Math.sin(state.clock.elapsedTime * 1.45) * 0.055
    const baseY = -1.75 + eased * 2.52 + hoverFloat * eased
    const baseScale = 0.28 + eased * 0.62

    // Absorb floating chrome emblem smoothly into the condensing center core
    const implodeT = Math.min(1, Math.max(0, lp / 0.52))
    const implodeEased = implodeT * implodeT * (3 - 2 * implodeT)

    mesh.position.y = baseY + (0.04 - baseY) * implodeEased
    mesh.scale.setScalar(baseScale * (1 - implodeEased * 0.96))
    mesh.rotation.y =
      (1 - eased) * -1.4 +
      Math.sin(state.clock.elapsedTime * 0.62) * 0.34 +
      implodeEased * 2.6
    mesh.rotation.x = Math.cos(state.clock.elapsedTime * 0.5) * 0.08
    mesh.visible = (reduceMotion || emergeT > 0.01) && lp < 0.52
  })

  return (
    <mesh ref={emblemRef} geometry={geometry} position={[0, -1.75, 0.35]}>
      <meshStandardMaterial
        color="#f4f6fb"
        metalness={1}
        roughness={0.08}
        envMapIntensity={2.1}
      />
    </mesh>
  )
}

/**
 * Shared studio cubemap environment (rendered once on frame 1) plus culled footer meshes.
 */
export function Footer3DGroup({
  inView,
  scrollRef,
  loopScrollRef,
  reduceMotion,
}: {
  inView: boolean
  scrollRef: MutableRefObject<number>
  loopScrollRef?: MutableRefObject<number>
  reduceMotion: boolean
}) {
  return (
    <>
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          position={[0, 4.5, 2]}
          rotation={[Math.PI / 2.4, 0, 0]}
          scale={[8, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#dce6f5"
          position={[-4.5, 0.8, 1.5]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[5, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f7f7fa"
          position={[4.5, -0.5, 2]}
          rotation={[0, -Math.PI / 2.2, 0]}
          scale={[4.5, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#ffffff"
          position={[0, -4, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={5}
        />
      </Environment>

      <group visible={inView} position={[0, 0, -0.25]} scale={0.96}>
        <ambientLight intensity={0.25} />
        <directionalLight position={[3, 4.5, 4]} intensity={2.2} color="#ffffff" />
        <directionalLight position={[-4, 1.5, 3]} intensity={1.2} color="#d6e2f5" />
        <FooterDottedSphere
          inView={inView}
          scrollRef={scrollRef}
          loopScrollRef={loopScrollRef}
          reduceMotion={reduceMotion}
        />
        <LiquidChromeEmblem
          inView={inView}
          scrollRef={scrollRef}
          loopScrollRef={loopScrollRef}
          reduceMotion={reduceMotion}
        />
      </group>
    </>
  )
}
