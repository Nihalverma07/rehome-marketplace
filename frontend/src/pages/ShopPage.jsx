import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { fetchListings } from '../api.js'
import { CATEGORIES, SORT_OPTIONS } from '../data.js'
import { Reveal } from '../hooks/useReveal.jsx'
import ListingGrid, { ListingGridSkeleton } from '../components/ListingGrid.jsx'

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const sort = searchParams.get('sort') ?? 'newest'

  const [input, setInput] = useState(q)
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    setInput(q)
  }, [q])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchListings({ search: q, category, sort })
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
  }, [q, category, sort, retryKey])

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (!value || (key === 'sort' && value === 'newest')) next.delete(key)
      else next.set(key, value)
    })
    setSearchParams(next)
  }

  const handleSearch = (event) => {
    event.preventDefault()
    updateParams({ q: input.trim() })
  }

  const clearAll = () => {
    setInput('')
    setSearchParams({})
  }

  const hasFilters = Boolean(q || category || sort !== 'newest')

  return (
    <>
      <section className="page-hero">
        <Reveal as="div" className="container" variant="up">
          <p className="eyebrow">The whole edit</p>
          <h1>Find your next favourite thing.</h1>
          <p className="page-lead">
            One-of-a-kind pieces, fairly priced and ready for a second chapter. Use the filters to find
            exactly what you have in mind.
          </p>
        </Reveal>
      </section>

      <section className="shop-section">
        <div className="container">
          <Reveal variant="up" delay={90}>
            <div className="shop-toolbar">
            <form className="shop-search" onSubmit={handleSearch} role="search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Search by item, category or detail..."
                aria-label="Search listings"
              />
              {input && (
                <button
                  type="button"
                  className="clear-input"
                  onClick={() => {
                    setInput('')
                    updateParams({ q: '' })
                  }}
                  aria-label="Clear search text"
                >
                  <X size={16} />
                </button>
              )}
              <button type="submit" className="button button-primary button-small">
                Search
              </button>
            </form>

            <div className="sort-control">
              <SlidersHorizontal size={17} aria-hidden="true" />
              <label htmlFor="sort">Sort by</label>
              <div className="select-wrap">
                <select id="sort" value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
                  {SORT_OPTIONS.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </div>
          </div>
          </Reveal>

          <Reveal as="div" className="category-pills" variant="fade" delay={160} aria-label="Filter by category">
            <button
              type="button"
              className={`filter-pill${category === '' ? ' active' : ''}`}
              onClick={() => updateParams({ category: '' })}
            >
              All finds
            </button>
            {CATEGORIES.map((item) => (
              <button
                type="button"
                key={item}
                className={`filter-pill${category === item ? ' active' : ''}`}
                onClick={() => updateParams({ category: item })}
              >
                {item}
              </button>
            ))}
          </Reveal>

          <div className="results-bar">
            <p aria-live="polite">
              {loading ? (
                'Looking for good things...'
              ) : (
                <>
                  <strong>{listings.length}</strong> {listings.length === 1 ? 'find' : 'finds'}
                  {q && (
                    <>
                      {' '}for <em>&ldquo;{q}&rdquo;</em>
                    </>
                  )}
                  {category && (
                    <>
                      {' '}in <em>{category}</em>
                    </>
                  )}
                </>
              )}
            </p>
            {hasFilters && (
              <button type="button" className="text-button" onClick={clearAll}>
                <RotateCcw size={14} />
                Clear all
              </button>
            )}
          </div>

          {loading && <ListingGridSkeleton count={8} />}

          {!loading && error && (
            <div className="state-panel state-error">
              <h3>We couldn&apos;t load the listings.</h3>
              <p>{error}</p>
              <button type="button" className="button button-primary button-small" onClick={() => setRetryKey((key) => key + 1)}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && listings.length === 0 && (
            <div className="state-panel">
              <span className="state-icon">
                <Search size={26} />
              </span>
              <h3>No finds match that search.</h3>
              <p>Try a different word or clear the filters to see everything.</p>
              <button type="button" className="button button-primary button-small" onClick={clearAll}>
                Show all finds
              </button>
            </div>
          )}

          {!loading && !error && listings.length > 0 && <ListingGrid listings={listings} />}
        </div>
      </section>
    </>
  )
}
