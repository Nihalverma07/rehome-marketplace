import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Heart,
  Leaf,
  MessageCircle,
  Orbit,
  Plus,
  Recycle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react'
import { fetchListings } from '../api.js'
import { POPULAR_SEARCHES } from '../data.js'
import { CATEGORY_META } from '../categories.jsx'
import { Reveal, useReveal } from '../hooks/useReveal.jsx'
import StatsBand from '../components/StatsBand.jsx'
import ListingGrid, { ListingGridSkeleton } from '../components/ListingGrid.jsx'

// The 3D stage is code-split so Three.js only downloads when needed.
const HeroScene = lazy(() => import('../components/HeroScene.jsx'))

const HOW_IT_WORKS = [
  {
    icon: Tag,
    title: 'List it in minutes',
    text: 'Add a photo, a price and the story behind your piece. Listing is always free.',
  },
  {
    icon: MessageCircle,
    title: 'Chat with a buyer',
    text: 'Answer questions, agree on a fair price and pick a safe place to meet.',
  },
  {
    icon: Heart,
    title: 'Pass it on',
    text: 'Hand over your item and enjoy the extra space. Someone else gets a new favourite.',
  },
]

function CategoryCard({ name, meta, index }) {
  const revealRef = useReveal()
  const Icon = meta.icon
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(name)}`}
      ref={revealRef}
      className={`category-card reveal-card tone-${meta.tone}`}
      style={{ animationDelay: `${(index % 4) * 70}ms` }}
    >
      <span className="category-icon">
        <Icon size={25} strokeWidth={1.7} />
      </span>
      <strong>{name}</strong>
      <span className="category-note">{meta.note}</span>
      <ArrowUpRight size={17} className="category-arrow" />
    </Link>
  )
}

function StepCard({ step, index }) {
  const revealRef = useReveal()
  const Icon = step.icon
  return (
    <div ref={revealRef} className="step-card reveal-card" style={{ animationDelay: `${index * 110}ms` }}>
      <span className="step-number">0{index + 1}</span>
      <span className="step-icon">
        <Icon size={24} strokeWidth={1.8} />
      </span>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
    </div>
  )
}

function ValueItem({ item, index }) {
  const revealRef = useReveal()
  const Icon = item.icon
  return (
    <div ref={revealRef} className="value-item reveal-card" style={{ animationDelay: `${index * 120}ms` }}>
      <span className="value-icon">
        <Icon size={22} />
      </span>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </div>
  )
}

const VALUE_ITEMS = [
  {
    icon: CheckCircle2,
    title: 'Curated with care',
    text: 'Clear photos, honest details and fair prices on every listing.',
  },
  {
    icon: Leaf,
    title: 'Kinder to the planet',
    text: 'Each item you rehome keeps useful things out of landfill.',
  },
  {
    icon: ShieldCheck,
    title: 'Simple and safe',
    text: 'Message sellers directly and meet in a public place that suits you.',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchListings({ featured: true, limit: 8 })
      .then((items) => {
        if (active) setFeatured(items)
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

  const goToSearch = (value) => {
    const query = value.trim()
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop')
  }

  const handleSearch = (event) => {
    event.preventDefault()
    goToSearch(term)
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <Sparkles size={15} />
              The second-hand edit
            </p>
            <h1>
              Good things deserve a <em>second home.</em>
            </h1>
            <p className="hero-lead">
              Pre-loved furniture, cameras, clothes and little treasures, all looking for their next chapter.
              Buy less, choose well, pass it on.
            </p>

            <form className="hero-search" onSubmit={handleSearch} role="search">
              <Search size={20} className="hero-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search chairs, cameras, vinyl..."
                aria-label="Search pre-loved items"
              />
              <button type="submit" className="button button-primary">
                Search
                <ArrowRight size={17} />
              </button>
            </form>

            <div className="popular-row">
              <span>Popular:</span>
              {POPULAR_SEARCHES.map((item) => (
                <button type="button" key={item} onClick={() => goToSearch(item)}>
                  {item}
                </button>
              ))}
            </div>

            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true">
                <span className="avatar avatar-1">MR</span>
                <span className="avatar avatar-2">TM</span>
                <span className="avatar avatar-3">NK</span>
                <span className="avatar avatar-4">SW</span>
              </div>
              <div>
                <div className="proof-stars" aria-label="Rated 4.8 out of 5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} fill="currentColor" strokeWidth={0} />
                  ))}
                  <span>4.8</span>
                </div>
                <p>Loved by 12,000+ mindful shoppers</p>
              </div>
            </div>
          </div>

          <div className="hero-visual hero-visual-3d" aria-label="Interactive 3D scene of pre-loved finds. Drag to look around.">
            <div className="hero-blob" aria-hidden="true" />
            <Suspense fallback={<div className="three-stage three-loading" aria-hidden="true" />}>
              <HeroScene />
            </Suspense>
            <span className="hero-chip">
              <Orbit size={15} aria-hidden="true" />
              Drag to explore in 3D
            </span>
            <div className="hero-stamp" aria-hidden="true">
              <Recycle size={22} />
              <span>New drops</span>
              <strong>every day</strong>
            </div>
            <div className="hero-doodle" aria-hidden="true">
              <svg viewBox="0 0 120 90" fill="none">
                <path d="M8 78C22 32 64 12 108 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 9" />
                <path d="M96 6l13 9-15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="hero-sparkle hero-sparkle-one" aria-hidden="true">
              <Sparkles size={26} />
            </span>
            <span className="hero-sparkle hero-sparkle-two" aria-hidden="true">
              <Sparkles size={18} />
            </span>
          </div>
        </div>
      </section>

      <section className="section categories-section">
        <div className="container">
          <Reveal className="section-heading" variant="up">
            <div>
              <p className="eyebrow">Browse the edit</p>
              <h2>Find your kind of thing.</h2>
            </div>
            <Link to="/shop" className="text-link">
              Shop all finds
              <ArrowUpRight size={17} />
            </Link>
          </Reveal>

          <div className="category-grid">
            {Object.entries(CATEGORY_META).map(([name, meta], index) => (
              <CategoryCard name={name} meta={meta} index={index} key={name} />
            ))}
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <Reveal className="section-heading" variant="up">
            <div>
              <p className="eyebrow">Fresh finds</p>
              <h2>Loved before, ready for more.</h2>
              <p className="section-lead">Hand-picked pieces with character, from sellers near you.</p>
            </div>
            <Link to="/shop" className="button button-outline button-small">
              View all finds
              <ArrowRight size={16} />
            </Link>
          </Reveal>

          {loading && <ListingGridSkeleton count={8} />}

          {!loading && error && (
            <div className="state-panel state-error">
              <h3>We couldn&apos;t load the finds.</h3>
              <p>{error}</p>
              <button type="button" className="button button-primary button-small" onClick={() => setRetryKey((key) => key + 1)}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && featured.length === 0 && (
            <div className="state-panel">
              <h3>No featured finds yet.</h3>
              <p>Be the first to list something lovely.</p>
              <Link to="/sell" className="button button-primary button-small">
                Sell an item
              </Link>
            </div>
          )}

          {!loading && !error && featured.length > 0 && <ListingGrid listings={featured} />}
        </div>
      </section>

      <StatsBand />

      <section className="section value-section">
        <div className="container">
          <Reveal className="value-band" variant="zoom">
            <div className="value-intro">
              <p className="eyebrow eyebrow-light">Why rehome?</p>
              <h2>Every pre-loved piece has a story. Yours is next.</h2>
              <p>
                We make buying and selling second-hand feel simple, warm and trustworthy, so good things
                stay in use for longer.
              </p>
            </div>
            <div className="value-grid">
              {VALUE_ITEMS.map((item, index) => (
                <ValueItem item={item} index={index} key={item.title} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section steps-section">
        <div className="container">
          <Reveal className="section-heading section-heading-center" variant="up">
            <div>
              <p className="eyebrow">Selling is simple</p>
              <h2>From your shelf to their story.</h2>
              <p className="section-lead">Three easy steps and your space feels lighter already.</p>
            </div>
          </Reveal>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((step, index) => (
              <StepCard step={step} index={index} key={step.title} />
            ))}
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="container">
          <Reveal className="cta-banner" variant="zoom">
            <div className="cta-copy">
              <p className="eyebrow eyebrow-light">Ready when you are</p>
              <h2>Something old is waiting for someone new.</h2>
              <p>Give the things you no longer use a fresh start. It takes just a few minutes.</p>
              <Link to="/sell" className="button button-light">
                <Plus size={18} />
                Start selling
              </Link>
            </div>
            <div className="cta-art" aria-hidden="true">
              <div className="cta-circle cta-circle-one" />
              <div className="cta-circle cta-circle-two" />
              <div className="cta-photo cta-photo-one">
                <img src="/items/chair.jpg" alt="" />
              </div>
              <div className="cta-photo cta-photo-two">
                <img src="/items/camera.jpg" alt="" />
              </div>
              <span className="cta-tag">
                <Tag size={17} />
                Free to list
              </span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
