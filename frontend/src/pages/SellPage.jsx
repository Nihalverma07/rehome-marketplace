import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react'
import { createListing } from '../api.js'
import { CATEGORIES, CONDITIONS, SAMPLE_PHOTOS } from '../data.js'
import { Reveal } from '../hooks/useReveal.jsx'
import { formatPrice } from '../utils.js'

const INITIAL_FORM = {
  title: '',
  category: 'Furniture',
  condition: 'Good',
  price: '',
  originalPrice: '',
  location: '',
  description: '',
  imageUrl: SAMPLE_PHOTOS[0].url,
  sellerName: '',
  sellerEmail: '',
}

const SELL_STEPS = [
  { title: 'Tell us what it is', text: 'A clear title and honest description help buyers say yes faster.' },
  { title: 'Show it in its best light', text: 'Pick a photo that shows the whole item and any small marks.' },
  { title: 'Set a fair price', text: 'Check similar items, then leave a little room for a friendly chat.' },
]

function FieldError({ id, message }) {
  if (!message) return null
  return (
    <span className="field-error" id={id}>
      {message}
    </span>
  )
}

export default function SellPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setSubmitError('')
  }

  const choosePhoto = (url) => {
    setForm((current) => ({ ...current, imageUrl: url }))
    setErrors((current) => ({ ...current, imageUrl: undefined }))
    setSubmitError('')
  }

  const validate = () => {
    const next = {}
    if (!form.title.trim()) next.title = 'Give your listing a title.'
    else if (form.title.trim().length > 140) next.title = 'Keep the title under 140 characters.'

    if (form.description.trim().length < 20) next.description = 'Write at least 20 characters so buyers know what to expect.'
    else if (form.description.trim().length > 4000) next.description = 'Keep the description under 4000 characters.'

    const price = Number(form.price)
    if (form.price === '' || Number.isNaN(price)) next.price = 'Enter a price.'
    else if (price <= 0) next.price = 'Price must be at least $0.01.'
    else if (price > 99999999.99) next.price = 'That price is a little too high.'

    if (form.originalPrice !== '') {
      const original = Number(form.originalPrice)
      if (Number.isNaN(original) || original <= 0) next.originalPrice = 'Enter a valid original price.'
      else if (!next.price && original < price) next.originalPrice = 'Original price cannot be lower than your asking price.'
    }

    if (!form.location.trim()) next.location = 'Add a city or neighborhood.'
    if (!form.imageUrl.trim()) next.imageUrl = 'Add a photo URL or pick a sample photo.'
    if (!form.sellerName.trim()) next.sellerName = 'Add your name so buyers know who they are talking to.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.sellerEmail.trim())) next.sellerEmail = 'Enter a valid email address.'

    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmitError('Please fix the highlighted fields.')
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      const created = await createListing({
        title: form.title.trim(),
        category: form.category,
        condition: form.condition,
        price: Number(Number(form.price).toFixed(2)),
        originalPrice: form.originalPrice === '' ? null : Number(Number(form.originalPrice).toFixed(2)),
        location: form.location.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        sellerName: form.sellerName.trim(),
        sellerEmail: form.sellerEmail.trim(),
      })
      navigate(`/items/${created.id}`, { state: { justListed: true } })
    } catch (err) {
      setErrors(err.errors ?? {})
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const previewPrice = Number(form.price) > 0 ? formatPrice(form.price) : '$0'

  return (
    <>
      <section className="page-hero sell-hero">
        <Reveal as="div" className="container" variant="up">
          <p className="eyebrow">Sell an item</p>
          <h1>Give your old things a new story.</h1>
          <p className="page-lead">
            Listing is free and takes just a few minutes. Describe your piece honestly, set a fair price
            and let a new owner find it.
          </p>
        </Reveal>
      </section>

      <section className="sell-section">
        <div className="container sell-grid">
          <Reveal as="aside" className="sell-aside" variant="left" delay={80}>
            <div className="sell-steps">
              {SELL_STEPS.map((step, index) => (
                <div className="sell-step" key={step.title}>
                  <span className="sell-step-number">{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="tip-card">
              <span className="tip-icon">
                <ShieldCheck size={22} />
              </span>
              <h3>A little tip from us</h3>
              <p>
                The best listings feel like a friendly note, not a sales pitch. Mention the size, any marks
                and why you loved the piece.
              </p>
            </div>
          </Reveal>

          <Reveal as="form" className="sell-form-card" variant="right" delay={140} onSubmit={handleSubmit} noValidate>
            <div className="form-section">
              <div className="form-section-head">
                <span className="form-section-icon">
                  <Camera size={19} />
                </span>
                <div>
                  <h2>Show it off</h2>
                  <p>Pick a sample photo or paste a link to your own image.</p>
                </div>
              </div>

              <div className="photo-preview-row">
                <img
                  src={form.imageUrl || SAMPLE_PHOTOS[0].url}
                  alt="Listing preview"
                  className="photo-preview"
                  onError={(event) => {
                    event.currentTarget.src = SAMPLE_PHOTOS[0].url
                  }}
                />
                <div className="photo-preview-copy">
                  <span className="mini-label">Live preview</span>
                  <strong>{form.title.trim() || 'Your listing title'}</strong>
                  <span className="photo-preview-price">{previewPrice}</span>
                  <span className="photo-preview-meta">
                    {form.category} · {form.condition}
                  </span>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="imageUrl">Photo URL</label>
                <div className="input-with-icon">
                  <ImageIcon size={17} />
                  <input
                    id="imageUrl"
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="https://... or choose a sample below"
                    aria-invalid={Boolean(errors.imageUrl)}
                  />
                </div>
                <FieldError id="imageUrl-error" message={errors.imageUrl} />
              </div>

              <div className="sample-photos" aria-label="Sample photos">
                {SAMPLE_PHOTOS.map((photo) => (
                  <button
                    type="button"
                    key={photo.url}
                    className={`sample-photo${form.imageUrl === photo.url ? ' selected' : ''}`}
                    onClick={() => choosePhoto(photo.url)}
                    aria-label={`Use sample photo: ${photo.label}`}
                    aria-pressed={form.imageUrl === photo.url}
                    title={photo.label}
                  >
                    <img src={photo.url} alt="" />
                    {form.imageUrl === photo.url && (
                      <span className="sample-check">
                        <CheckCircle2 size={15} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-head">
                <span className="form-section-icon">
                  <Tag size={19} />
                </span>
                <div>
                  <h2>The details</h2>
                  <p>Clear, honest info helps the right buyer find it.</p>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="title">Listing title</label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Walnut side table with brass handles"
                  maxLength="140"
                  aria-invalid={Boolean(errors.title)}
                />
                <FieldError id="title-error" message={errors.title} />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="category">Category</label>
                  <select id="category" name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="condition">Condition</label>
                  <select id="condition" name="condition" value={form.condition} onChange={handleChange}>
                    {CONDITIONS.map((condition) => (
                      <option key={condition}>{condition}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="price">Asking price</label>
                  <div className="price-input">
                    <span>$</span>
                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      aria-invalid={Boolean(errors.price)}
                    />
                  </div>
                  <FieldError id="price-error" message={errors.price} />
                </div>
                <div className="form-field">
                  <label htmlFor="originalPrice">
                    Original price <span className="optional">optional</span>
                  </label>
                  <div className="price-input">
                    <span>$</span>
                    <input
                      id="originalPrice"
                      name="originalPrice"
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      value={form.originalPrice}
                      onChange={handleChange}
                      placeholder="0.00"
                      aria-invalid={Boolean(errors.originalPrice)}
                    />
                  </div>
                  <FieldError id="originalPrice-error" message={errors.originalPrice} />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="What is it, how does it feel to use, and are there any marks or repairs? Tell buyers the useful bits."
                  aria-invalid={Boolean(errors.description)}
                />
                <div className="field-foot">
                  <FieldError id="description-error" message={errors.description} />
                  <span className="char-count">{form.description.length}/4000</span>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="City, State"
                  aria-invalid={Boolean(errors.location)}
                />
                <FieldError id="location-error" message={errors.location} />
              </div>
            </div>

            <div className="form-section">
              <div className="form-section-head">
                <span className="form-section-icon">
                  <Sparkles size={19} />
                </span>
                <div>
                  <h2>About you</h2>
                  <p>Buyers will use these details to reply to your listing.</p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="sellerName">Your name</label>
                  <input
                    id="sellerName"
                    name="sellerName"
                    value={form.sellerName}
                    onChange={handleChange}
                    placeholder="Alex Morgan"
                    aria-invalid={Boolean(errors.sellerName)}
                  />
                  <FieldError id="sellerName-error" message={errors.sellerName} />
                </div>
                <div className="form-field">
                  <label htmlFor="sellerEmail">Email</label>
                  <input
                    id="sellerEmail"
                    name="sellerEmail"
                    type="email"
                    value={form.sellerEmail}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.sellerEmail)}
                  />
                  <span className="field-hint">Kept private. Only used for buyer replies.</span>
                  <FieldError id="sellerEmail-error" message={errors.sellerEmail} />
                </div>
              </div>
            </div>

            {submitError && (
              <p className="form-alert form-alert-error" role="alert">
                {submitError}
              </p>
            )}

            <div className="form-submit-row">
              <button type="submit" className="button button-primary button-large" disabled={submitting}>
                {submitting ? (
                  <>
                    <LoaderCircle size={19} className="spin" />
                    Publishing your listing...
                  </>
                ) : (
                  <>
                    Publish listing
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
              <p>By publishing, you agree to describe your item honestly and kindly.</p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
