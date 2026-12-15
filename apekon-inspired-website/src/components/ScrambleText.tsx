import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const DEFAULT_GLYPHS = 'απεικόνΛΞΔΣΩ#%01'

export function ScrambleText({
  text,
  hoverText,
  glyphs = DEFAULT_GLYPHS,
  stepMs = 24,
  className,
}: {
  text: string
  hoverText?: string
  glyphs?: string
  stepMs?: number
  className?: string
}) {
  const [scrambled, setScrambled] = useState<{ base: string; value: string } | null>(null)
  const timerRef = useRef<number | null>(null)
  const reducedMotion = useReducedMotion()

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scrambleTo = useCallback(
    (target: string) => {
      clearTimer()
      if (reducedMotion) {
        setScrambled({ base: text, value: target })
        return
      }
      let frame = 0
      const total = target.length
      timerRef.current = window.setInterval(() => {
        frame += 0.55
        const next = target
          .split('')
          .map((char, index) => {
            if (char === ' ') return ' '
            if (index < frame) return char
            const seed = Math.floor(frame * 7 + index * 13)
            return glyphs[Math.abs(seed) % glyphs.length]
          })
          .join('')
        setScrambled({ base: text, value: next })
        if (frame >= total) {
          setScrambled(target === text ? null : { base: text, value: target })
          clearTimer()
        }
      }, stepMs)
    },
    [clearTimer, glyphs, reducedMotion, stepMs, text],
  )

  useEffect(() => clearTimer, [clearTimer])

  const shown = scrambled && scrambled.base === text ? scrambled.value : text

  return (
    <span
      className={className}
      onPointerEnter={() => scrambleTo(hoverText ?? text)}
      onPointerLeave={() => {
        if (hoverText) scrambleTo(text)
      }}
      onFocus={() => scrambleTo(hoverText ?? text)}
      onBlur={() => {
        if (hoverText) scrambleTo(text)
      }}
    >
      {shown}
    </span>
  )
}
