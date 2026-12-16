import type { MouseEvent } from 'react'
import { Shield } from 'lucide-react'

export interface AmazonGoldBadgeProps {
  size?: 'sm' | 'md' | 'lg'
  suffix?: string
  href?: string
  title?: string
  className?: string
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

/**
 * Executive Amazon GOLD Partner badge ported from Fakhri's brand system
 * with crimson surface accents and metallic gold typography.
 */
export function AmazonGoldBadge({
  size = 'md',
  suffix,
  href,
  title = 'Amazon Service Provider Network (SPN) GOLD Partner — Fakhri IT Services',
  className = '',
  onClick,
}: AmazonGoldBadgeProps) {
  const iconSize = size === 'lg' ? 16 : size === 'sm' ? 12 : 14
  const classes = `amazon-gold-pill amazon-gold-pill-${size}${href ? ' is-interactive' : ''}${className ? ` ${className}` : ''}`

  const content = (
    <>
      <Shield
        size={iconSize}
        strokeWidth={2.2}
        color="var(--brand-red, #880808)"
        aria-hidden="true"
      />
      <span>
        Amazon <strong className="amazon-gold-word">GOLD</strong> Partner
      </span>
      {suffix && <span className="amazon-gold-suffix">{suffix}</span>}
    </>
  )

  if (href) {
    const isExternal = href.startsWith('http')
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className={classes}
        data-cursor="magnetic"
        title={title}
        aria-label={title}
        onClick={onClick}
      >
        {content}
      </a>
    )
  }

  return (
    <span className={classes} title={title}>
      {content}
    </span>
  )
}
