/**
 * Static image dual-bust fallback for reduced-motion accessibility mode
 * (zero Three.js dependency so WebGL remains code-split).
 */
export function StaticHalftoneSilhouette() {
  const base = typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL ? import.meta.env.BASE_URL : '/'
  const src = `${base.endsWith('/') ? base : `${base}/`}images/hero-bust-sprite.png`

  return (
    <div className="hero-silhouette-static" aria-hidden="true">
      <img src={src} alt="" className="hero-silhouette-static__bust hero-silhouette-static__bust--left" />
      <img src={src} alt="" className="hero-silhouette-static__bust hero-silhouette-static__bust--right" />
    </div>
  )
}
