/**
 * Loads the pre-baked CC0 MakeHuman (`hm08` + young adult male proportions,
 * DQS-posed raised cupped hand, 1-level Catmull-Clark quad subdivision,
 * and spatially thinned surface dots) binary asset `public/models/fakhri-human-bust.bin`.
 */

export type HumanBustFieldData = {
  vertCount: number
  positions: Float32Array
  normals: Float32Array
  core: Float32Array
  spacing: Float32Array
  dotKeep: Float32Array
  seed: Float32Array
  triIndices: Uint16Array
  edgeIndices: Uint16Array
}

const MAGIC_FKHB = 0x42484b46 // 'FKHB' little-endian
const HEADER_BYTES = 40
const align4 = (n: number) => (n + 3) & ~3

function hashSeed(index: number, salt: number): number {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function parseBustBinary(buffer: ArrayBuffer): HumanBustFieldData {
  const view = new DataView(buffer)
  if (buffer.byteLength < HEADER_BYTES) {
    throw new Error('Invalid human bust binary header size')
  }
  const magic = view.getUint32(0, true)
  if (magic !== MAGIC_FKHB) {
    throw new Error(`Unexpected bust binary magic: 0x${magic.toString(16)}`)
  }

  const vertCount = view.getUint32(4, true)
  const triIndexCount = view.getUint32(8, true)
  const edgeIndexCount = view.getUint32(12, true)
  const minX = view.getFloat32(16, true)
  const minY = view.getFloat32(20, true)
  const minZ = view.getFloat32(24, true)
  const sizeX = view.getFloat32(28, true)
  const sizeY = view.getFloat32(32, true)
  const sizeZ = view.getFloat32(36, true)

  const posBytes = align4(vertCount * 3 * 2)
  const normBytes = align4(vertCount * 3)
  const metaBytes = align4(vertCount * 3)
  const triBytes = align4(triIndexCount * 2)

  let cursor = HEADER_BYTES
  const u16Pos = new Uint16Array(buffer, cursor, vertCount * 3)
  cursor += posBytes

  const i8Norm = new Int8Array(buffer, cursor, vertCount * 3)
  cursor += normBytes

  const u8Meta = new Uint8Array(buffer, cursor, vertCount * 3)
  cursor += metaBytes

  const triIndices = new Uint16Array(buffer.slice(cursor, cursor + triIndexCount * 2))
  cursor += triBytes

  const edgeIndices = new Uint16Array(buffer.slice(cursor, cursor + edgeIndexCount * 2))

  const positions = new Float32Array(vertCount * 3)
  const normals = new Float32Array(vertCount * 3)
  const core = new Float32Array(vertCount)
  const spacing = new Float32Array(vertCount)
  const dotKeep = new Float32Array(vertCount)
  const seed = new Float32Array(vertCount * 2)

  const inv16 = 1 / 65535
  const inv127 = 1 / 127
  const inv255 = 1 / 255

  for (let i = 0; i < vertCount; i += 1) {
    const p3 = i * 3
    positions[p3] = minX + u16Pos[p3] * inv16 * sizeX
    positions[p3 + 1] = minY + u16Pos[p3 + 1] * inv16 * sizeY
    positions[p3 + 2] = minZ + u16Pos[p3 + 2] * inv16 * sizeZ

    const nx = i8Norm[p3] * inv127
    const ny = i8Norm[p3 + 1] * inv127
    const nz = i8Norm[p3 + 2] * inv127
    const nLen = Math.hypot(nx, ny, nz) || 1
    normals[p3] = nx / nLen
    normals[p3 + 1] = ny / nLen
    normals[p3 + 2] = nz / nLen

    core[i] = u8Meta[p3] * inv255
    spacing[i] = u8Meta[p3 + 1] * inv255
    dotKeep[i] = u8Meta[p3 + 2] * inv255

    seed[i * 2] = hashSeed(i, 1.37)
    seed[i * 2 + 1] = hashSeed(i, 7.91) * Math.PI * 2
  }

  return {
    vertCount,
    positions,
    normals,
    core,
    spacing,
    dotKeep,
    seed,
    triIndices,
    edgeIndices,
  }
}

let cachedBustPromise: Promise<HumanBustFieldData> | null = null

export function loadHumanBustModel(): Promise<HumanBustFieldData> {
  if (!cachedBustPromise) {
    const base = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/'
    const url = `${base.endsWith('/') ? base : `${base}/`}models/fakhri-human-bust.bin`
    cachedBustPromise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch human bust model (${res.status})`)
        return res.arrayBuffer()
      })
      .then(parseBustBinary)
  }
  return cachedBustPromise
}

if (typeof window !== 'undefined') {
  void loadHumanBustModel().catch(() => {
    cachedBustPromise = null
  })
}
