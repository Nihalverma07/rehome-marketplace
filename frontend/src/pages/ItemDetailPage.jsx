import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Eye,
  Heart,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react'
import { fetchListing, fetchListings, sendInquiry } from '../api.js'
import { useSaved } from '../context/SavedContext.jsx'
import { Reveal } from '../hooks/useReveal.jsx'
import { conditionClass, formatDate, formatPrice, initials } from '../utils.js'
import ListingGrid from '../components/ListingGrid.jsx'

const ModelScene = lazy(() => import('../components/ModelScene.jsx'))

function InquiryModal({ listing, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: `Hi ${listing.sellerName.split(' ')[0]}, is "${listing.title}" still available?`,
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Your name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (form.message.trim().length < 10) nextErrors.message = 'Message must be at least 10 characters.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setSubmitError('')
    try {
      await sendInquiry(listing.id, {
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      setSent(true)
    } catch (err) {
      setErrors(err.errors ?? {})
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close message window">
          <X size={20} />
        </button>

        {sent ? (
          <div className="modal-success">
            <span className="success-icon">
              <CheckCircle2 size={30} />
            </span>
            <h2 id="inquiry-title">Your message is on its way.</h2>
            <p>
              {listing.sellerName} will see your note about the {listing.title.toLowerCase()}. They can reply
              to you at <strong>{form.email.trim()}</strong>.
            </p>
            <button type="button" className="button button-primary" onClick={onClose}>
              Back to the listing
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow">Message the seller</p>
            <h2 id="inquiry-title">Ask about this find.</h2>
            <div className="modal-item">
              <img src={listing.imageUrl} alt="" />
              <div>
                <strong>{listing.title}</strong>
                <span>{formatPrice(listing.price)}</span>
              </div>
            </div>

            <form className="modal-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="inquiry-name">Your name</label>
                <input
                  id="inquiry-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Alex Morgan"
                  autoFocus
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className="form-field">
                <label htmlFor="inquiry-email">Email</label>
                <input
                  id="inquiry-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
              <div className="form-field">
                <label htmlFor="inquiry-message">Message</label>
                <textarea
                  id="inquiry-message"
                  name="message"
                  rows="4"
                  value={form.message}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && <span className="field-error">{errors.message}</span>}
              </div>

              {submitError && <p className="form-alert form-alert-error">{submitError}</p>}

              <button type="submit" className="button button-primary button-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <LoaderCircle size={18} className="spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Send message
                  </>
                )}
              </button>
              <p className="modal-note">For your safety, never send money before you see the item.</p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default function ItemDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const { isSaved, toggleSaved } = useSaved()
  const [listing, setListing] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setModalOpen(false)

    Promise.all([fetchListing(id), fetchListings()])
      .then(([item, all]) => {
        if (!active) return
        setListing(item)
        const others = all.filter((candidate) => candidate.id !== item.id)
        const sameCategory = others.filter((candidate) => candidate.category === item.category)
        const rest = others.filter((candidate) => candidate.category !== item.category)
        setRelated([...sameCategory, ...rest].slice(0, 4))
      })
      .catch((err) => {
        if (active) setError(err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="container detail-loading" aria-label="Loading listing">
        <div className="skeleton skeleton-line skeleton-line-short" />
        <div className="detail-grid">
          <div className="skeleton skeleton-detail-image" />
          <div className="detail-skeleton-copy">
            <div className="skeleton skeleton-line skeleton-line-short" />
            <div className="skeleton skeleton-line skeleton-title" />
            <div className="skeleton skeleton-line skeleton-line-medium" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-button" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="container page-state-wrap">
        <div className="state-panel">
          <span className="state-icon">
            <Sparkles size={26} />
          </span>
          <h2>{error?.status === 404 ? 'This find has moved on.' : 'We couldn’t open this listing.'}</h2>
          <p>{error?.status === 404 ? 'It may have been sold or removed by the seller.' : error?.message}</p>
          <Link to="/shop" className="button button-primary button-small">
            Browse other finds
          </Link>
        </div>
      </div>
    )
  }

  const saved = isSaved(listing.id)
  const discount =
    listing.originalPrice && Number(listing.originalPrice) > Number(listing.price)
      ? Math.round((1 - Number(listing.price) / Number(listing.originalPrice)) * 100)
      : null

  return (
    <>
      <div className="container detail-wrap">
        <Link to="/shop" className="back-link">
          <ArrowLeft size={17} />
          Back to shop
        </Link>

        {location.state?.justListed && (
          <div className="form-alert form-alert-success detail-success" role="status">
            <CheckCircle2 size={19} />
            <span>Your listing is live. It now appears in the shop for everyone to discover.</span>
          </div>
        )}

        <div className="detail-grid">
          <Reveal as="div" className="detail-gallery" variant="left">
            <Suspense fallback={<div className="model-card"><div className="model-stage three-stage three-loading" aria-hidden="true" /></div>}>
              <ModelScene listing={listing} />
            </Suspense>
            <div className="detail-image-wrap">
              <img src={listing.imageUrl} alt={listing.title} className="detail-image" />
              <span className={`condition-badge condition-${conditionClass(listing.condition)}`}>
                {listing.condition}
              </span>
            </div>
            <div className="detail-image-note">
              <Sparkles size={17} />
              <span>One of a kind. Once it&apos;s gone, it&apos;s gone.</span>
            </div>
          </Reveal>

          <Reveal as="div" className="detail-info" variant="right" delay={120}>
            <p className="eyebrow">{listing.category}</p>
            <div className="detail-title-row">
              <h1>{listing.title}</h1>
              <button
                type="button"
                className={`icon-button detail-heart${saved ? ' is-saved' : ''}`}
                onClick={() => toggleSaved(listing.id)}
                aria-label={saved ? 'Remove from saved items' : 'Save this item'}
                aria-pressed={saved}
              >
                <Heart size={21} fill={saved ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="detail-price-row">
              <span className="detail-price">{formatPrice(listing.price)}</span>
              {listing.originalPrice && <span className="detail-original">{formatPrice(listing.originalPrice)}</span>}
              {discount && <span className="save-badge">Save {discount}%</span>}
            </div>

            <p className="detail-description">{listing.description}</p>

            <dl className="detail-facts">
              <div>
                <dt>
                  <Tag size={17} />
                  Condition
                </dt>
                <dd>{listing.condition}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={17} />
                  Location
                </dt>
                <dd>{listing.location}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={17} />
                  Listed
                </dt>
                <dd>{formatDate(listing.createdAt)}</dd>
              </div>
              <div>
                <dt>
                  <Eye size={17} />
                  Views
                </dt>
                <dd>{listing.views}</dd>
              </div>
            </dl>

            <div className="seller-card">
              <div className="seller-head">
                <span className="avatar avatar-large">{initials(listing.sellerName)}</span>
                <div>
                  <span className="seller-label">Sold by</span>
                  <strong>{listing.sellerName}</strong>
                  <span className="seller-reply">Usually replies within a day</span>
                </div>
              </div>
              <div className="seller-actions">
                <button type="button" className="button button-primary" onClick={() => setModalOpen(true)}>
                  <MessageCircle size={18} />
                  Message seller
                </button>
                <button
                  type="button"
                  className={`button button-outline${saved ? ' is-saved' : ''}`}
                  onClick={() => toggleSaved(listing.id)}
                >
                  <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <div className="buyer-note">
              <ShieldCheck size={19} />
              <p>
                <strong>A friendly reminder:</strong> meet in a public place, check the item before you pay
                and trust your instincts.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section related-section">
          <div className="container">
            <Reveal className="section-heading" variant="up">
              <div>
                <p className="eyebrow">Keep browsing</p>
                <h2>You might also like.</h2>
              </div>
              <Link to="/shop" className="text-link">
                See all finds
              </Link>
            </Reveal>
            <ListingGrid listings={related} />
          </div>
        </section>
      )}

      {modalOpen && <InquiryModal listing={listing} onClose={() => setModalOpen(false)} />}
    </>
  )
}
