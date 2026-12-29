import { useEffect } from 'react'

let sharedObserver = null

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getObserver() {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            sharedObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
  }
  return sharedObserver
}

/**
 * Returns a ref callback. Attach it to any element and it will get the
 * `is-visible` class the first time it scrolls into view. Pair it with the
 * reveal styles in `styles/motion.css` (use `data-reveal` or `.reveal-card`).
 */
export function useReveal() {
  return (element) => {
    if (!element) return
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      element.classList.add('is-visible')
      return
    }
    getObserver().observe(element)
  }
}

/**
 * Convenience wrapper: <Reveal variant="up" delay={120} as="section">…</Reveal>
 */
export function Reveal({
  as: Tag = 'div',
  variant = 'up',
  delay = 0,
  className = '',
  children,
  ...rest
}) {
  const revealRef = useReveal()
  return (
    <Tag
      ref={revealRef}
      data-reveal={variant}
      className={className}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Small helper so components can trigger one-off entrance animations on mount. */
export function useEntranceAnimation() {
  useEffect(() => {
    document.body.classList.add('page-entered')
    return () => document.body.classList.remove('page-entered')
  }, [])
}
