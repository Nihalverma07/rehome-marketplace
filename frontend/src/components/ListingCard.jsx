import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import { useSaved } from '../context/SavedContext.jsx'
import { conditionClass, formatPrice, initials } from '../utils.js'

export default function ListingCard({ listing, featured = false }) {
  const { isSaved, toggleSaved } = useSaved()
  const saved = isSaved(listing.id)

  return (
    <article className={`listing-card${featured ? ' listing-card-featured' : ''}`}>
      <Link to={`/items/${listing.id}`} className="listing-image-wrap" aria-label={`View ${listing.title}`}>
        <img src={listing.imageUrl} alt={listing.title} className="listing-image" loading="lazy" />
        <span className={`condition-badge condition-${conditionClass(listing.condition)}`}>{listing.condition}</span>
      </Link>

      <button
        type="button"
        className={`heart-button${saved ? ' is-saved' : ''}`}
        onClick={() => toggleSaved(listing.id)}
        aria-label={saved ? `Remove ${listing.title} from saved items` : `Save ${listing.title}`}
        aria-pressed={saved}
      >
        <Heart size={18} fill={saved ? 'currentColor' : 'none'} strokeWidth={2} />
      </button>

      <div className="listing-body">
        <div className="listing-meta">
          <span>{listing.category}</span>
          <span className="meta-sep" aria-hidden="true">•</span>
          <span className="listing-location">
            <MapPin size={13} />
            {listing.location}
          </span>
        </div>

        <h3 className="listing-title">
          <Link to={`/items/${listing.id}`}>{listing.title}</Link>
        </h3>

        <div className="listing-footer">
          <div className="price-row">
            <span className="listing-price">{formatPrice(listing.price)}</span>
            {listing.originalPrice && (
              <span className="listing-original">{formatPrice(listing.originalPrice)}</span>
            )}
          </div>
          <div className="seller-mini" title={`Sold by ${listing.sellerName}`}>
            <span className="avatar avatar-small">{initials(listing.sellerName)}</span>
            <span>{listing.sellerName.split(' ')[0]}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
