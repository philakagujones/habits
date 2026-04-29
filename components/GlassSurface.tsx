import type { HTMLAttributes, ReactNode } from 'react'

type Variant = 'card' | 'panel' | 'nav'

interface Props extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant
  children: ReactNode
}

const VARIANT_CLASS: Record<Variant, string> = {
  card: 'bg-card border border-border rounded-[18px] shadow-[var(--glass-shadow)]',
  panel: 'glass-panel border border-(--glass-border) shadow-[var(--glass-shadow)]',
  nav: 'glass-nav border border-(--glass-border) shadow-[var(--glass-shadow)]',
}

export default function GlassSurface({
  variant = 'card',
  className = '',
  children,
  ...rest
}: Props) {
  return (
    <div className={`${VARIANT_CLASS[variant]} ${className}`} {...rest}>
      {children}
    </div>
  )
}
