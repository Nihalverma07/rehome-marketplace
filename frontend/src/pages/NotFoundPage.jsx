import { Link } from 'react-router-dom'
import { ArrowRight, Compass } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="container page-state-wrap">
      <div className="state-panel">
        <span className="state-icon">
          <Compass size={28} />
        </span>
        <p className="eyebrow">404</p>
        <h2>This page has found a new home.</h2>
        <p>The link may be old, or the page may have moved. Let&apos;s get you back to the good things.</p>
        <Link to="/" className="button button-primary button-small">
          Back to home
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  )
}
