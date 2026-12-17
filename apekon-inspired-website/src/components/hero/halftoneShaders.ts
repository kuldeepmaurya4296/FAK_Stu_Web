// Textured Image Bust & True-Color Halftone Dispersion Particle Shaders:
// Renders `hero-bust-sprite.png` cleanly inside independent 3D tilted parallax groups,
// layers live purple-blue-orange dotted particle mesh on top with soft radial repel/flow ripple,
// and disperses smoothly on scroll reverse reveal.

export const IMAGE_BUST_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uMirror;
uniform float uReveal;
uniform float uExpand;
uniform float uCalmScroll;
uniform vec2 uLocalHoverPoint;
uniform float uHoverStrength;
uniform float uPulse;
uniform float uAudioEnergy;

varying vec2 vUv;
varying float vRevealMask;
varying float vExpand;
varying float vAuraWave;
varying float vHoverCarve;
varying float vHoverRing;

void main() {
  float expand = clamp(uExpand, 0.0, 1.0);
  float disperseT = pow(smoothstep(0.06, 1.0, expand), 1.35);

  vec2 texUv = vec2(uMirror > 0.5 ? 1.0 - uv.x : uv.x, uv.y);

  // Subtle organic breathing motion
  float breathPhase = uTime * 1.15 + position.y * 1.45 + position.x * 0.95;
  vec3 pos = position;
  pos.y += cos(breathPhase * 0.85) * 0.012 * uCalmScroll;
  pos.z += sin(breathPhase * 1.1 + 0.6) * 0.018 * uCalmScroll;

  // Soft spherical hover zone in local bust coords
  vec2 toCursor = pos.xy - uLocalHoverPoint;
  float cDist = length(toCursor);
  vec2 radialDir = cDist > 0.001 ? toCursor / cDist : vec2(0.0);
  float cEnv = exp(-cDist * cDist * 4.0) * uHoverStrength * uCalmScroll;
  float ripple = sin(cDist * 17.5 - uTime * 7.8) * exp(-cDist * 2.3) * uHoverStrength * uCalmScroll;

  // Fluid 3D topological swell & subtle radial flow pulse (zero contour tearing)
  pos.xy += radialDir * (ripple * 0.008);
  pos.z += cEnv * 0.16 + ripple * 0.055;
  pos.z += disperseT * 0.35;

  float localDist = length(position.xy);
  vec2 localDir = localDist > 0.0005 ? position.xy / localDist : vec2(0.0, 1.0);
  float easeReveal = 1.0 - pow(1.0 - smoothstep(0.05, 0.92, uReveal), 3.0);
  pos.xy += localDir * (1.0 - easeReveal) * 0.16;
  pos.z -= (1.0 - easeReveal) * 0.38;

  // Click / audio gentle Z pulse
  float clickWave = exp(-pow((localDist - (1.0 - uPulse) * 1.8) * 3.5, 2.0)) * uPulse * uCalmScroll;
  float audioWave = sin(position.y * 5.2 + uTime * 7.2) * uAudioEnergy * uCalmScroll;
  pos.z += clickWave * 0.08 + audioWave * 0.04;

  vAuraWave = sin(uv.y * 9.0 - uTime * 1.55) * 0.5 + 0.5;
  vUv = texUv;
  vRevealMask = smoothstep(0.04, 0.88, uReveal);
  vExpand = expand;
  vHoverCarve = cEnv;
  vHoverRing = clamp(abs(ripple) * 0.85 + cEnv * 0.5, 0.0, 1.0);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`

export const IMAGE_BUST_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform sampler2D uTexture;

varying vec2 vUv;
varying float vRevealMask;
varying float vExpand;
varying float vAuraWave;
varying float vHoverCarve;
varying float vHoverRing;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  if (vRevealMask <= 0.004 || vExpand >= 0.62) discard;

  vec4 tex = texture2D(uTexture, clamp(vUv, vec2(0.002), vec2(0.998)));
  if (tex.a <= 0.015) discard;

  // Gentle circular halftone fade on scroll expand
  float expandT = smoothstep(0.06, 0.58, vExpand);
  float smoothFade = 1.0 - expandT;
  vec2 microCell = vUv * vec2(128.0, 154.0);
  float cellRnd = hash21(floor(microCell));
  float dotDist = length(fract(microCell) - 0.5);
  float dotCutoff = mix(1.0, 0.0, clamp(expandT * 1.15 - cellRnd * 0.35, 0.0, 1.0));
  float circleDissolve = mix(1.0, 1.0 - smoothstep(max(0.0, dotCutoff * 0.65 - 0.12), dotCutoff * 0.65 + 0.12, dotDist), smoothstep(0.04, 0.25, vExpand));

  // Illuminate concentric purple-blue-orange UV halftone wave crests under cursor
  float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  float gridRidge = smoothstep(0.66, 0.90, luma);
  vec3 chroma = tex.rgb - vec3(luma);
  float waveEnergy = clamp(vHoverCarve * 0.55 + vHoverRing * 1.1 + vAuraWave * 0.28, 0.0, 1.35);
  vec3 energized = tex.rgb + chroma * (waveEnergy * 0.72);
  vec3 ringHighlight = vec3(0.11, 0.095, 0.15) * gridRidge * clamp(vHoverCarve * 0.55 + vHoverRing * 1.2, 0.0, 1.2);
  vec3 troughTone = vec3(0.042, 0.055, 0.01) * (1.0 - gridRidge) * waveEnergy;
  vec3 col = clamp(energized + ringHighlight - troughTone, 0.0, 1.0);
  float hoverRelief = 1.0 - (1.0 - gridRidge) * clamp(vHoverCarve * 0.22, 0.0, 0.22);
  float alpha = tex.a * vRevealMask * smoothFade * circleDissolve * hoverRelief;
  if (alpha <= 0.008) discard;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`

export const IMAGE_PARTICLE_VERTEX_SHADER = /* glsl */ `
attribute vec3 aColor;
attribute float aPixelAlpha;
attribute float aSide;
attribute vec2 aSeed;

uniform float uTime;
uniform float uSideOffset;
uniform float uViewportHeight;
uniform float uDpr;
uniform float uReveal;
uniform float uCondenseFlash;
uniform float uExpand;
uniform float uCalmScroll;
uniform vec2 uHoverLocal;
uniform vec2 uTrailLocal;
uniform float uHoverStrength;
uniform float uHoverSpeed;
uniform float uPulse;
uniform float uAudioEnergy;

varying vec3 vColor;
varying float vAlpha;
varying float vExpandSoft;

void main() {
  float expand = clamp(uExpand, 0.0, 1.0);
  float disperseT = pow(smoothstep(0.06, 1.0, expand), 1.25);

  vec3 basePos = position;

  float localDist = length(position.xy);
  vec2 localDir = localDist > 0.0005 ? position.xy / localDist : vec2(cos(aSeed.y), sin(aSeed.y));
  vec2 approxWorld = vec2(position.x + aSide * mix(uSideOffset, uSideOffset * 0.16, smoothstep(0.0, 0.44, expand)), position.y);
  vec2 globalDir = length(approxWorld) > 0.0005 ? normalize(approxWorld) : localDir;

  // Entry Reveal burst -> converge smoothly onto bust silhouette
  float flightDelay = aSeed.x * 0.22;
  float localReveal = smoothstep(flightDelay, flightDelay + 0.68, uReveal);
  float easeAssemble = 1.0 - pow(1.0 - localReveal, 3.0);
  float scatter = 1.0 - easeAssemble;

  float swirl = aSeed.y + aSeed.x * 6.2831853;
  vec3 scatterOffset = vec3(
    (localDir.x * (0.45 + aSeed.x * 0.55) + cos(swirl) * 0.35) * scatter,
    (localDir.y * (0.35 + aSeed.x * 0.45) + sin(swirl) * 0.35) * scatter,
    (aSeed.x - 0.35) * 0.9 * scatter
  );

  // Subtle organic breathing flow even at idle on desktop and touch mobile
  float idlePhase = uTime * 1.1 + aSeed.y + position.y * 1.8;
  vec3 idleFloat = vec3(
    cos(idlePhase * 0.7) * 0.004,
    sin(idlePhase * 0.9) * 0.006,
    sin(idlePhase) * 0.008
  ) * uCalmScroll * (1.0 - scatter);

  vec3 pos = basePos + scatterOffset + idleFloat;

  // Local cursor radial repel + organic flow ripple (inside figure bounds, zero silhouette blowout)
  float hStrength = uHoverStrength * uCalmScroll;
  vec2 toDot = position.xy - uHoverLocal;
  float cDist = length(toDot);
  vec2 awayDir = cDist > 0.001 ? toDot / cDist : localDir;

  vec2 toTrail = position.xy - uTrailLocal;
  float tDist = length(toTrail);
  vec2 trailDir = tDist > 0.001 ? toTrail / tDist : awayDir;

  float edgeGuard = smoothstep(0.76, 0.99, aPixelAlpha);
  float outwardness = clamp(dot(awayDir, localDir), 0.0, 1.0);
  float contourSafe = (1.0 - outwardness * 0.95) * edgeGuard;

  float cEnv = exp(-cDist * cDist * 3.8) * hStrength;
  float tEnv = exp(-tDist * tDist * 3.0) * hStrength;
  float cRipple = sin(cDist * 16.5 - uTime * 7.8) * exp(-cDist * 2.2) * hStrength;
  vec2 swirlDir = vec2(-awayDir.y, awayDir.x) * (aSide > 0.0 ? -1.0 : 1.0);

  // Soft radial repel + fluid tangential wave + synced 3D lift
  float pushAmt = (cEnv * (0.044 + uHoverSpeed * 0.026) + tEnv * 0.016) * contourSafe;
  float swirlAmt = (cEnv * (0.026 + uHoverSpeed * 0.016) + cRipple * 0.014) * contourSafe;
  pos.xy += awayDir * pushAmt + trailDir * (tEnv * 0.012 * contourSafe) + awayDir * (cRipple * 0.010 * contourSafe) + swirlDir * swirlAmt;
  pos.z += (cEnv * 0.17 + tEnv * 0.07 + cRipple * 0.058) * edgeGuard;

  // Scroll dispersion explosion
  pos.xy += (globalDir * (0.88 + aSeed.x * 1.55) + vec2(cos(swirl), sin(swirl)) * (0.45 + aSeed.x * 0.78)) * disperseT;
  pos.z += disperseT * mix(0.25, 1.55, aSeed.x);

  // Subtle pinpoint dotted mesh texture at rest (0.24) surging cleanly on hover ripple / scroll reveal
  float idleDots = 0.22 * edgeGuard * step(0.55, aSeed.x) * (1.0 - disperseT);
  float hoverPresence = clamp((cEnv * 1.45 + tEnv * 0.75 + abs(cRipple) * 0.95) * edgeGuard, 0.0, 1.0);
  float pulseWeight = clamp(uCondenseFlash * 0.75 + uPulse * 0.7 + uAudioEnergy * 0.35, 0.0, 1.0);
  float phaseWeight = max(idleDots, max(scatter * 1.15, max(hoverPresence, max(pulseWeight, smoothstep(0.05, 0.32, expand)))));

  float hoverScale = 1.0 + cEnv * 0.65 + max(cRipple, 0.0) * 0.38;
  float dotRadius = (0.0033 + aSeed.x * 0.0014) * hoverScale * (1.0 + disperseT * 6.2) * (0.75 + 0.25 * easeAssemble);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float modelScale = length(vec3(modelViewMatrix[0][0], modelViewMatrix[0][1], modelViewMatrix[0][2]));
  float projScale = projectionMatrix[1][1] * 0.5 * uViewportHeight * uDpr;
  float pixelDiam = (dotRadius * 2.15 * modelScale / max(0.42, -mvPos.z)) * projScale;

  float expandFade = 1.0 - smoothstep(0.46, 0.98, expand + (aSeed.x - 0.5) * 0.15);
  float revealAppear = smoothstep(0.0, 0.10, uReveal);
  float mask = revealAppear * expandFade * phaseWeight * aPixelAlpha;
  gl_PointSize = clamp(pixelDiam * step(0.008, mask), 0.0, 140.0);

  vec3 depthRim = aColor * vec3(0.84, 0.80, 1.04);
  vec3 corePearl = mix(depthRim, vec3(1.0, 0.99, 1.0), clamp(cEnv * 0.75 + max(cRipple, 0.0) * 0.35, 0.0, 0.80));
  vColor = mix(aColor, corePearl, clamp((cEnv * 0.95 + abs(cRipple) * 0.55) * (1.0 - disperseT), 0.0, 1.0));
  float hoverAlphaBoost = mix(0.40, 0.90, edgeGuard);
  vAlpha = clamp(mask * mix(hoverAlphaBoost, 0.95, clamp(disperseT + scatter, 0.0, 1.0)), 0.0, 0.95);
  vExpandSoft = smoothstep(0.14, 0.85, expand);
}
`

export const IMAGE_PARTICLE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

varying vec3 vColor;
varying float vAlpha;
varying float vExpandSoft;

void main() {
  if (vAlpha <= 0.006) discard;
  vec2 cxy = 2.0 * gl_PointCoord - 1.0;
  float r2 = dot(cxy, cxy);
  if (r2 > 1.0) discard;

  float dist = sqrt(r2);
  float feather = mix(0.32, 0.55, vExpandSoft);
  float circleAlpha = 1.0 - smoothstep(1.0 - feather, 1.0, dist);
  float alpha = vAlpha * circleAlpha;
  if (alpha <= 0.005) discard;

  gl_FragColor = vec4(vColor, alpha);
}
`
