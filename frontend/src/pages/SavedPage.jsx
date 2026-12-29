import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart } from 'lucide-react'
import { fetchListings } from '../api.js'
import { useSaved } from '../context/SavedContext.jsx'
import { Reveal } from '../hooks/useReveal.jsx'
import ListingGrid, { ListingGridSkeleton } from '../components/ListingGrid.jsx'

export default function SavedPage() {
  const { savedIds } = useSaved()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchListings()
      .then((items) => {
        if (active) setListings(items)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [retryKey])

  const saved = listings.filter((listing) => savedIds.includes(listing.id))

  return (
    <>
      <section className="page-hero page-hero-compact">
        <Reveal as="div" className="container" variant="up">
          <p className="eyebrow">Your collection</p>
          <h1>Saved for later.</h1>
          <p className="page-lead">
            A little shortlist of things you love. Your saved items stay on this device.
          </p>
        </Reveal>
      </section>

      <section className="shop-section saved-section">
        <div className="container">
          {loading && savedIds.length > 0 && <ListingGridSkeleton count={Math.min(savedIds.length, 4)} />}

          {!loading && error && (
            <div className="state-panel state-error">
              <h3>We couldn&apos;t load your saved items.</h3>
              <p>{error}</p>
              <button type="button" className="button button-primary button-small" onClick={() => setRetryKey((key) => key + 1)}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && saved.length === 0 && (
            <div className="state-panel">
              <span className="state-icon">
                <Heart size={27} />
              </span>
              <h3>{savedIds.length > 0 ? 'Your saved finds have moved on.' : 'Nothing saved just yet.'}</h3>
              <p>
                {savedIds.length > 0
                  ? 'The items on your shortlist are no longer available. There are plenty more good things waiting.'
                  : 'Tap the heart on any listing to keep it here while you decide.'}
              </p>
              <Link to="/shop" className="button button-primary button-small">
                Browse finds
                <ArrowRight size={16} />
              </Link>
            </div>
          )}

          {!loading && !error && saved.length > 0 && (
            <>
              <div className="results-bar">
                <p>
                  <strong>{saved.length}</strong> {saved.length === 1 ? 'saved find' : 'saved finds'}
                </p>
              </div>
              <ListingGrid listings={saved} />
            </>
          )}
        </div>
      </section>
    </>
  )
}
