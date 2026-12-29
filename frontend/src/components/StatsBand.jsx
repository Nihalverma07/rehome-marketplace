import { useEffect, useRef, useState } from 'react'
import { Reveal } from '../hooks/useReveal.jsx'

const STATS = [
  { value: 12400, suffix: '+', label: 'happy shoppers browsing' },
  { value: 8900, suffix: '', label: 'items given a second home' },
  { value: 4.8, decimals: 1, suffix: '/5', label: 'average seller rating' },
  { value: 36, suffix: 't', label: 'CO₂ kept out of landfill a year' },
]

function CountUp({ value, decimals = 0, suffix = '', animate }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!animate) {
      setDisplay(0)
      return undefined
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      return undefined
    }
    const duration = 1500
    const startTime = performance.now()
    let raf = 0
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(value * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [animate, value])

  return (
    <strong className="stat-number">
      {display.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      <span>{suffix}</span>
    </strong>
  )
}

/** Animated count-up stats band — numbers start counting when scrolled into view. */
export default function StatsBand() {
  const sectionRef = useRef(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSeen(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className="section stats-section" ref={sectionRef}>
      <div className="container">
        <Reveal className="stats-band" variant="up">
          <div className="stats-intro">
            <p className="eyebrow">The rehome effect</p>
            <h2>Small acts of reuse, adding up.</h2>
          </div>
          <div className="stats-grid">
            {STATS.map((stat) => (
              <div className="stat-cell" key={stat.label}>
                <CountUp value={stat.value} decimals={stat.decimals} suffix={stat.suffix} animate={seen} />
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
