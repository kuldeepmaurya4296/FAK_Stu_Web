export const SIMPLEX_NOISE_3D_GLSL = /* glsl */ `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`

export const SILK_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

export const SILK_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec3 uAccent;
uniform float uImplodeProgress;
uniform float uImplodeStrength;
uniform float uAudioEnergy;
uniform float uOpacity;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float silkHeight(vec2 p) {
  float drift = uTime * 0.14;
  p += 0.14 * vec2(sin(p.y * 1.9 + drift), cos(p.x * 1.4 - drift * 0.85));

  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 hand = (uPointer - 0.5) * vec2(aspect, 1.0) * 2.0;
  float pointerInfluence = exp(-dot(p - hand, p - hand) * 1.55);

  float fold = p.x * 0.78 + p.y * 0.54 + 0.34 * sin(p.y * 1.65 - p.x * 0.48 + drift);
  float primary = sin(fold * 4.2 + drift) * 0.24;
  float secondary = sin(fold * 8.4 - drift * 0.65) * 0.055;
  float micro = sin(p.y * 5.2 + p.x * 2.1 + drift * 1.3) * 0.02;

  // Inward silk tension ripple during the reverse implosion
  float radialDist = length(p);
  float targetR = mix(2.8, 0.0, uImplodeProgress);
  float implodeRing = exp(-pow((radialDist - targetR) * 2.4, 2.0)) * sin((radialDist - targetR) * 14.0) * 0.14 * uImplodeStrength;

  return primary + secondary + micro + pointerInfluence * 0.14 * (1.0 + uAudioEnergy * 0.6) + implodeRing;
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0) * 2.0;

  float h = silkHeight(p);
  float eps = 0.007;
  vec3 n = normalize(vec3(
    (h - silkHeight(p + vec2(eps, 0.0))) / eps,
    (h - silkHeight(p + vec2(0.0, eps))) / eps,
    1.0
  ));

  vec3 lightDir = normalize(vec3((uPointer.x - 0.5) * 1.35 - 0.45, (uPointer.y - 0.5) * 0.75 + 0.72, 1.0));
  vec3 reflected = reflect(vec3(0.0, 0.0, -1.0), n);

  float broadSheen = pow(max(dot(reflected, lightDir), 0.0), 7.5);
  float rimSheen = pow(max(dot(reflected, normalize(vec3(-0.75, 0.32, 0.68))), 0.0), 34.0);
  float ridgeHighlight = smoothstep(0.54, 0.94, reflected.y) * 0.15;

  float vignette = 1.0 - smoothstep(0.28, 1.58, length((vUv - 0.5) * vec2(0.95, 0.88)));
  float centerWeight = 1.0 - 0.12 * exp(-pow((vUv.y - 0.5) * 4.2, 2.0));

  // Crisp architectural White silk backdrop with subtle silver-gray sheen folds
  vec3 silkBase = vec3(0.992, 0.992, 0.995);
  vec3 silkFoldTint = vec3(0.935, 0.938, 0.946);
  float foldMix = clamp(0.54 + h * 0.72 + (broadSheen * 0.24) + (ridgeHighlight * 0.45), 0.0, 1.0);
  vec3 color = mix(silkFoldTint, silkBase, foldMix * centerWeight + 0.08 * vignette);
  color += vec3(0.018, 0.018, 0.02) * (broadSheen * 0.32 + rimSheen * 0.26);

  // Subtle ambient contact depth behind the center jet-black 3D sphere
  float coreShadow = exp(-dot(p, p) * 1.85);
  color -= vec3(0.038, 0.038, 0.042) * coreShadow * (0.28 + uImplodeStrength * 0.42 + uAudioEnergy * 0.22);

  // Anti-banding dither grain
  float grain = hash21(gl_FragCoord.xy + fract(uTime) * 173.0);
  color += (grain - 0.5) * 0.005;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), clamp(uOpacity, 0.0, 1.0));
}
`

export const IMPLOSION_GRID_VERTEX_SHADER = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const IMPLOSION_GRID_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uDpr;
uniform float uTime;
uniform float uProgress;
uniform float uIntensity;
uniform vec2 uCenter;
uniform vec3 uAccent;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void isoTriangle(vec2 px, float H, out vec2 cell, out vec2 cc, out float bMin) {
  vec3 k = vec3(
    px.y,
    dot(px, vec2(0.8660254, 0.5)),
    dot(px, vec2(-0.8660254, 0.5))
  ) / H;
  vec3 ki = floor(k);
  vec3 kf = k - ki;

  float ori = ki.x - ki.y - ki.z;
  cell = vec2(ki.y * 2.0 + ori, ki.z);

  vec3 kc = ori < 0.5
    ? ki + vec3(0.6666667, 0.3333333, 0.3333333)
    : ki + vec3(0.3333333, 0.6666667, 0.6666667);

  cc.y = kc.x * H;
  cc.x = (kc.y - kc.z) * H * 0.57735027;

  bMin = ori < 0.5
    ? min(1.0 - kf.x, min(kf.y, kf.z))
    : min(kf.x, min(1.0 - kf.y, 1.0 - kf.z));
}

void main() {
  if (uIntensity <= 0.002) discard;

  vec2 viewSize = uResolution / max(1.0, uDpr);
  vec2 px = gl_FragCoord.xy / max(1.0, uDpr);
  vec2 center = uCenter * viewSize;

  float cellSize = 36.0;
  float H = cellSize * 0.8660254;
  float bandWidth = 240.0;
  float maxRadius = length(max(center, viewSize - center)) + 70.0;

  // Inverse (inward) wave travels from outer edges into screen center
  float waveR = mix(maxRadius + 30.0, -45.0, uProgress);

  vec2 toCenter = center - px;
  float distPx = length(toCenter);
  float bandEnv = exp(-pow((distPx - waveR) / (bandWidth * 0.58), 2.0));
  vec2 dirOut = distPx > 1.0 ? -toCenter / distPx : vec2(0.0);

  // Pull triangles inward toward screen center as the implosion wave sweeps over them
  float suction = bandEnv * sin(clamp(uProgress, 0.0, 1.0) * 3.14159265) * 34.0;
  vec2 warpedPx = px + dirOut * suction;

  vec2 cell;
  vec2 cc;
  float bMin;
  isoTriangle(warpedPx, H, cell, cc, bMin);

  float rnd = hash21(cell);
  float jitter = (rnd - 0.5) * 68.0;
  float d = length(cc - center);

  // Behind the inward-moving front (from waveR outward toward edges)
  float behindFront = (d + jitter) - waveR;
  if (behindFront <= 0.0) discard;

  float frontFlash = 1.0 - smoothstep(0.0, 28.0, behindFront);
  float trail = 1.0 - smoothstep(0.0, bandWidth, behindFront);
  if (trail <= 0.002 && frontFlash <= 0.002) discard;

  float triScale = mix(1.0, 0.42, clamp(behindFront / bandWidth, 0.0, 1.0));
  float edgeDist = (bMin - (1.0 - triScale) / 3.0) * H;
  if (edgeDist < -0.5) discard;

  float twinkle = 0.62 + 0.38 * sin(uTime * 19.0 + rnd * 28.0);
  float lineMask = 1.0 - smoothstep(0.0, 1.45, max(0.0, edgeDist));
  float facetGlow = (1.0 - lineMask) * frontFlash * 0.14 * (0.4 + 0.6 * rnd);

  // Inward condensing ring glow near the center as implosion finishes
  float condenseRing = exp(-pow((distPx - max(waveR, 0.0)) / 24.0, 2.0)) * smoothstep(0.35, 0.92, uProgress) * 0.55;

  float strength = (lineMask * (frontFlash * 1.15 + trail * 0.42) * twinkle + facetGlow + condenseRing) * uIntensity;
  if (strength <= 0.003) discard;

  vec3 wireColor = mix(vec3(0.08, 0.08, 0.1), vec3(0.55, 0.04, 0.04), clamp(frontFlash * 0.72, 0.0, 1.0));
  gl_FragColor = vec4(wireColor, clamp(strength * 0.85, 0.0, 1.0));
}
`

export const OBSIDIAN_SPHERE_VERTEX_SHADER = /* glsl */ `
${SIMPLEX_NOISE_3D_GLSL}

uniform float uTime;
uniform float uRadius;
uniform float uHoverStrength;
uniform vec3 uHoverPoint;
uniform float uHoverSpeed;
uniform float uPulse;
uniform float uSolarSurge;
uniform float uAudioEnergy;

varying vec3 vLocalDir;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vDisplacement;
varying float vHoverMask;
varying float vSolarCrest;

float calcDisplacement(vec3 dir, out float spotMask, out float solarWave) {
  vec3 hoverDir = normalize(uHoverPoint);
  float distToCursor = distance(dir, hoverDir);

  spotMask = exp(-distToCursor * distToCursor * 3.1) * uHoverStrength;
  float ripple = sin(distToCursor * 14.5 - uTime * 5.6) * exp(-distToCursor * 2.0) * uHoverStrength;

  float n1 = snoise(dir * 2.15 + vec3(uTime * 0.58, -uTime * 0.44, uTime * 0.38));
  float n2 = snoise(dir * 4.45 - vec3(uTime * 0.92, uTime * 0.68, -uTime * 0.52));
  float organicNoise = n1 * 0.66 + n2 * 0.34;

  float ambientLiquid = snoise(dir * 1.45 + vec3(uTime * 0.18, -uTime * 0.14, uTime * 0.12)) * 0.015;

  // Sun-like boiling solar convection agitation ("halchal")
  float sun1 = snoise(dir * 3.1 + vec3(uTime * 2.4, -uTime * 1.9, uTime * 1.6));
  float sun2 = snoise(dir * 6.2 - vec3(uTime * 3.4, uTime * 2.8, -uTime * 2.5));
  float sun3 = sin(dir.y * 12.0 - uTime * 9.5 + sun1 * 4.2) * 0.32;
  solarWave = (sun1 * 0.55 + sun2 * 0.35 + sun3 * 0.18) * uSolarSurge;
  float solarMorph = solarWave * 0.145;

  float hoverMorph = uHoverStrength * (
    spotMask * 0.145
    + (0.28 + spotMask * 0.85 + uHoverSpeed * 0.45) * organicNoise * 0.175
    + ripple * (0.048 + uHoverSpeed * 0.042)
  );

  float pulseMorph = uPulse * (organicNoise * 0.11 + sin(dir.y * 8.0 - uTime * 7.0) * 0.03);
  float audioMorph = uAudioEnergy * n1 * 0.055;

  return ambientLiquid + solarMorph + hoverMorph + pulseMorph + audioMorph;
}

vec3 displacedPosition(vec3 dir, out float disp, out float spotMask, out float solarWave) {
  disp = calcDisplacement(dir, spotMask, solarWave);
  return dir * (uRadius + disp);
}

void main() {
  vec3 unitDir = normalize(position);
  float disp = 0.0;
  float spotMask = 0.0;
  float solarWave = 0.0;
  vec3 pos = displacedPosition(unitDir, disp, spotMask, solarWave);

  // Orthonormal tangent basis on unit sphere for smooth finite-difference normals
  vec3 upAxis = abs(unitDir.y) < 0.999 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(upAxis, unitDir));
  vec3 bitangent = cross(unitDir, tangent);

  float eps = 0.016;
  float dDummy1 = 0.0;
  float dDummy2 = 0.0;
  float sDummy1 = 0.0;
  float sDummy2 = 0.0;
  float wDummy1 = 0.0;
  float wDummy2 = 0.0;
  vec3 posT = displacedPosition(normalize(unitDir + tangent * eps), dDummy1, sDummy1, wDummy1);
  vec3 posB = displacedPosition(normalize(unitDir + bitangent * eps), dDummy2, sDummy2, wDummy2);

  vec3 localNormal = normalize(cross(posT - pos, posB - pos));
  if (dot(localNormal, unitDir) < 0.0) {
    localNormal = -localNormal;
  }

  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * localNormal);
  vLocalDir = unitDir;
  vDisplacement = disp;
  vHoverMask = spotMask;
  vSolarCrest = abs(solarWave);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`

export const OBSIDIAN_SPHERE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uRevealAlpha;
uniform float uPlanetReveal;
uniform float uHoverStrength;
uniform float uSolarSurge;
uniform float uScrollDarken;
uniform float uAudioEnergy;
uniform vec3 uAccent;

varying vec3 vLocalDir;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying float vDisplacement;
varying float vHoverMask;
varying float vSolarCrest;

vec2 projectCubeUv(vec3 dir) {
  vec3 ad = abs(dir);
  vec2 cubeUv;
  if (ad.x >= ad.y && ad.x >= ad.z) {
    cubeUv = atan(dir.zy / max(0.0001, ad.x));
  } else if (ad.y >= ad.x && ad.y >= ad.z) {
    cubeUv = atan(dir.xz / max(0.0001, ad.y));
  } else {
    cubeUv = atan(dir.xy / max(0.0001, ad.z));
  }
  return cubeUv * 1.27323954; // 4.0 / PI -> [-1, 1]
}

// Planetary isometric triangle-by-triangle eclipse materialization on the sphere dome
void planetSurfaceReveal(vec3 dir, float ndotv, out float wireLine, out float solidFill) {
  if (uPlanetReveal >= 0.999) {
    wireLine = 0.0;
    solidFill = 1.0;
    return;
  }

  vec2 cubeUv = projectCubeUv(dir);
  float density = 6.5;
  float H = 0.8660254;
  vec2 p = cubeUv * density;

  vec3 k = vec3(
    p.y,
    dot(p, vec2(0.8660254, 0.5)),
    dot(p, vec2(-0.8660254, 0.5))
  ) / H;
  vec3 ki = floor(k);
  vec3 kf = k - ki;
  float ori = ki.x - ki.y - ki.z;
  vec2 cell = vec2(ki.y * 2.0 + ori, ki.z);

  float bMin = ori < 0.5
    ? min(1.0 - kf.x, min(kf.y, kf.z))
    : min(kf.x, min(1.0 - kf.y, 1.0 - kf.z));

  float seed = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  float order = seed * 0.44 + (1.0 - ndotv) * 0.34 + (0.5 - dir.y * 0.5) * 0.22;

  float a = uPlanetReveal * 1.42;
  float wireOn = smoothstep(order * 0.72, order * 0.72 + 0.18, a);
  solidFill = smoothstep(order * 0.72 + 0.08, order * 0.72 + 0.36, a);
  float wireFade = 1.0 - smoothstep(order * 0.72 + 0.16, order * 0.72 + 0.38, a);

  float aa = clamp(length(fwidth(dir)) * density * 1.15, 0.02, 0.2);
  float edge = 1.0 - smoothstep(0.0, 0.042 + aa, bMin);
  wireLine = edge * wireOn * wireFade;
}

// Equi-angular cube projection for high-density micro-triangle & dotted chrome weave
void microMeshPattern(vec3 dir, out float groove, out float dotSpec, out float facetSeed) {
  vec2 cubeUv = projectCubeUv(dir);

  float density = 22.0;
  float H = 0.8660254;
  vec2 p = cubeUv * density;

  vec3 k = vec3(
    p.y,
    dot(p, vec2(0.8660254, 0.5)),
    dot(p, vec2(-0.8660254, 0.5))
  ) / H;
  vec3 ki = floor(k);
  vec3 kf = k - ki;

  float ori = ki.x - ki.y - ki.z;
  vec2 cell = vec2(ki.y * 2.0 + ori, ki.z);

  float bMin = ori < 0.5
    ? min(1.0 - kf.x, min(kf.y, kf.z))
    : min(kf.x, min(1.0 - kf.y, 1.0 - kf.z));

  float bMax = ori < 0.5
    ? max(1.0 - kf.x, max(kf.y, kf.z))
    : max(kf.x, max(1.0 - kf.y, 1.0 - kf.z));

  float aa = clamp(length(fwidth(dir)) * density * 1.15, 0.03, 0.28);
  groove = 1.0 - smoothstep(0.02, 0.11 + aa, bMin);
  dotSpec = smoothstep(0.76 - aa, 0.94, bMax);
  facetSeed = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
}

vec3 sampleStudioEnvironment(vec3 r) {
  // Deep jet-black obsidian dome with crisp neutral studio reflections on White backdrop
  vec3 env = mix(vec3(0.006, 0.006, 0.008), vec3(0.05, 0.052, 0.06), smoothstep(-0.65, 0.85, r.y));

  // Broad top-left cool studio key reflection defining black-glass curvature
  vec3 keyBoxDir = normalize(vec3(-0.56, 0.54, 0.62));
  float keyDot = max(dot(r, keyBoxDir), 0.0);
  float keyCore = smoothstep(0.86, 0.985, keyDot);
  float keyHalo = pow(keyDot, 7.5) * 0.24;
  env += vec3(0.86, 0.88, 0.94) * (keyCore * 0.84 + keyHalo);

  // Lower-right subtle silver bounce (reveals etched micro-mesh at 4-5 o'clock)
  vec3 fillBoxDir = normalize(vec3(0.56, -0.44, 0.70));
  float fillBounce = pow(max(dot(r, fillBoxDir), 0.0), 10.0);
  env += vec3(0.32, 0.34, 0.38) * fillBounce;

  // Crisp left & right grazing silver catchlights (9 o'clock & 3 o'clock)
  vec3 leftStrip = normalize(vec3(-0.92, -0.05, 0.38));
  float leftCatch = pow(max(dot(r, leftStrip), 0.0), 46.0);
  env += vec3(0.76, 0.79, 0.86) * leftCatch * 0.72;

  vec3 rightStrip = normalize(vec3(0.92, -0.08, 0.38));
  float rightCatch = pow(max(dot(r, rightStrip), 0.0), 50.0);
  env += vec3(0.82, 0.84, 0.90) * rightCatch * 0.78;

  return env;
}

void main() {
  if (uRevealAlpha <= 0.002) discard;

  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 R = reflect(-V, N);

  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.8);
  float sharpRim = pow(1.0 - ndotv, 6.2);
  float topCrown = smoothstep(0.15, 0.85, N.y) * pow(1.0 - ndotv, 4.2);

  float planetWire = 0.0;
  float planetSolid = 1.0;
  planetSurfaceReveal(normalize(vLocalDir), ndotv, planetWire, planetSolid);
  if (planetSolid <= 0.002 && planetWire <= 0.002) discard;

  vec3 envColor = sampleStudioEnvironment(R);

  // Broad + crisp specular terms for liquid dark-chrome gloss
  vec3 keyLight = normalize(vec3(-2.6, 2.8, 3.8));
  vec3 halfKey = normalize(keyLight + V);
  float specBroad = pow(max(dot(N, halfKey), 0.0), 14.0);
  float specTight = pow(max(dot(N, halfKey), 0.0), 92.0);

  vec3 rightRimLight = normalize(vec3(4.2, -0.3, 1.6));
  vec3 halfRight = normalize(rightRimLight + V);
  float specRight = pow(max(dot(N, halfRight), 0.0), 64.0);

  vec3 leftRimLight = normalize(vec3(-4.2, -0.2, 1.6));
  vec3 halfLeft = normalize(leftRimLight + V);
  float specLeft = pow(max(dot(N, halfLeft), 0.0), 58.0);

  // Micro-triangle / micro-dot surface weave illuminated primarily inside studio light pools
  float groove = 0.0;
  float dotSpec = 0.0;
  float facetSeed = 0.0;
  microMeshPattern(normalize(vLocalDir), groove, dotSpec, facetSeed);

  float lowerBounce = pow(max(dot(R, normalize(vec3(0.55, -0.44, 0.70))), 0.0), 6.5);
  float grazingSparkle = smoothstep(0.18, 0.74, fresnel) * smoothstep(0.32, 0.88, facetSeed) * 0.28;
  float meshExposure = clamp(
    specBroad * 0.95 + lowerBounce * 0.85 + grazingSparkle + vHoverMask * 0.45 + uSolarSurge * 0.42,
    0.0,
    1.0
  );

  // Bright top-left reflection shows etched dark triangle grooves; lower-right midtone reveals crisp silver edges
  float facetShimmer = 0.74 + 0.52 * facetSeed;
  float microSurface = mix(1.0, facetShimmer * (1.0 - groove * 0.58) + dotSpec * 0.22, meshExposure * 0.88);

  // Jet-black obsidian body modulated by etched micro-mesh and studio reflections
  vec3 obsidianBody = vec3(0.005, 0.005, 0.007);
  vec3 litChrome = envColor * microSurface;
  vec3 color = mix(obsidianBody, litChrome, 0.18 + fresnel * 0.36 + meshExposure * 0.34);

  // Subtle etched micro-wireframe glints inside the lower-right reflection & grazing boundary
  float bounceWire = groove * (lowerBounce * 0.22 + grazingSparkle * 0.30);
  color += vec3(0.68, 0.71, 0.76) * bounceWire;

  // Smooth clearcoat cool specular & dark rim contour on top of jet-black obsidian body
  color += vec3(0.92, 0.94, 0.98) * (specTight * 0.82 + specRight * 0.52 + specLeft * 0.44);
  color += vec3(0.55, 0.58, 0.64) * (sharpRim * 0.18 + topCrown * 0.22);

  // Subtle liquid-metal sheen along Simplex-morphed crests
  float crest = smoothstep(0.015, 0.14, abs(vDisplacement));
  color += vec3(0.76, 0.78, 0.84) * crest * (0.14 + fresnel * 0.34) * uHoverStrength;

  // Sun-like boiling convection specular shimmer along churning crests
  vec3 solarGlow = mix(vec3(0.72, 0.74, 0.80), uAccent * 0.55, 0.25);
  color += solarGlow * (vSolarCrest * (0.28 + fresnel * 0.52) + sharpRim * uSolarSurge * 0.48);
  color += vec3(0.62, 0.64, 0.68) * groove * uSolarSurge * 0.20;

  // Audio energy subtle specular rim shimmer
  color += vec3(0.78, 0.14, 0.14) * sharpRim * uAudioEnergy * 0.22;

  // Dark silhouette rim separation against White Hero backdrop
  color *= 1.0 - smoothstep(0.45, 0.92, sharpRim) * 0.35;

  // Planetary wireframe sketch leading edge as the sphere materializes
  vec3 finalColor = color * planetSolid + vec3(0.18, 0.18, 0.22) * planetWire * 0.82;
  finalColor = mix(finalColor, vec3(0.02, 0.02, 0.024), uScrollDarken * 0.94);

  // Solid jet-black liquid-obsidian clearcoat
  float innerPeek = mix(0.992 - (1.0 - fresnel) * (0.012 + uHoverStrength * 0.09), 1.0, uScrollDarken);
  float glassAlpha = max(clamp(innerPeek, 0.90, 1.0) * planetSolid, planetWire * 0.85) * uRevealAlpha;

  gl_FragColor = vec4(finalColor, glassAlpha);
}
`

export const OBSIDIAN_BACKSHELL_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uRevealAlpha;
uniform float uPlanetReveal;
uniform vec3 uAccent;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  if (uRevealAlpha <= 0.002 || uPlanetReveal <= 0.25) discard;
  vec3 N = normalize(-vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float innerFresnel = pow(1.0 - ndotv, 2.8);
  vec3 color = mix(vec3(0.012, 0.012, 0.015), vec3(0.28, 0.30, 0.34), innerFresnel);
  float alpha = innerFresnel * 0.24 * uRevealAlpha * smoothstep(0.25, 0.95, uPlanetReveal);
  gl_FragColor = vec4(color, alpha);
}
`

export const LATTICE_VERTEX_SHADER = /* glsl */ `
${SIMPLEX_NOISE_3D_GLSL}

attribute vec3 aBary;

uniform float uTime;
uniform float uHoverStrength;
uniform float uAudioEnergy;
uniform float uPulse;
uniform float uBreathScale;

varying vec3 vBary;
varying vec3 vWorldPos;
varying float vEnergy;

void main() {
  vBary = aBary;
  vec3 dir = normalize(position);
  float n = snoise(dir * 2.4 + vec3(uTime * 0.7, -uTime * 0.5, uTime * 0.4));
  float symp = n * (uHoverStrength * 0.048 + uAudioEnergy * 0.035 + uPulse * 0.05);
  vec3 pos = position * uBreathScale + dir * symp;
  vEnergy = clamp(0.5 + 0.5 * n, 0.0, 1.0);
  vec4 worldPos = modelMatrix * vec4(pos, 1.0);
  vWorldPos = worldPos.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`

export const LATTICE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uRevealAlpha;
uniform float uHoverStrength;
uniform float uAudioEnergy;
uniform float uCoreMix;
uniform vec3 uPrimaryColor;
uniform vec3 uGlowColor;

varying vec3 vBary;
varying vec3 vWorldPos;
varying float vEnergy;

void main() {
  if (uRevealAlpha <= 0.002) discard;

  float minBary = min(vBary.x, min(vBary.y, vBary.z));
  float fw = max(0.0005, fwidth(minBary));

  // Subtle faint inner wireframe lattice visible mainly on hover or gently underneath glass
  float edgeCore = 1.0 - smoothstep(0.0, fw * 1.15, minBary);
  float edgeHalo = 1.0 - smoothstep(0.0, fw * 3.2, minBary);

  float pulse = 0.78 + 0.22 * sin(uTime * 2.0 + vWorldPos.y * 2.4 + vEnergy * 3.14);
  float boost = 0.36 + uHoverStrength * 1.15 + uAudioEnergy * 0.7;

  float alpha = (edgeCore * 0.26 + edgeHalo * 0.08) * pulse * uRevealAlpha;
  if (alpha <= 0.003) discard;

  vec3 col = mix(uGlowColor, uPrimaryColor, edgeCore * 0.72 + vEnergy * 0.25);
  col = mix(col, vec3(0.86, 0.88, 0.92), edgeCore * (0.45 + uCoreMix * 0.25));
  col *= boost;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`
