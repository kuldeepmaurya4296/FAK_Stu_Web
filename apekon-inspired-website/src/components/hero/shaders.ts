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

  float radialDistNorm = length((vUv - 0.5) * vec2(1.08, 1.0));
  float centerGlow = 1.0 - smoothstep(0.08, 0.92, radialDistNorm);
  float centerWeight = 1.0 - 0.08 * exp(-pow((vUv.y - 0.5) * 4.0, 2.0));

  // Clean off-white center studio spotlight transitioning smoothly into soft light gray perimeter
  vec3 radialCenter = vec3(0.988, 0.989, 0.994);
  vec3 radialEdge = vec3(0.918, 0.923, 0.938);
  vec3 radialSurface = mix(radialEdge, radialCenter, centerGlow);
  vec3 silkFoldTint = radialSurface - vec3(0.016, 0.015, 0.012);
  float foldMix = clamp(0.56 + h * 0.65 + (broadSheen * 0.22) + (ridgeHighlight * 0.35), 0.0, 1.0);
  vec3 color = mix(silkFoldTint, radialSurface, foldMix * centerWeight);
  color += vec3(0.012, 0.012, 0.014) * (broadSheen * 0.26 + rimSheen * 0.20);

  // Ultra-subtle depth softness behind center headline/figures
  float coreShadow = exp(-dot(p, p) * 1.9);
  color -= vec3(0.018, 0.018, 0.022) * coreShadow * (0.14 + uImplodeStrength * 0.36 + uAudioEnergy * 0.18);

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
