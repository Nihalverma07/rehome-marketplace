import ListingCard from './ListingCard.jsx'

export function ListingGridSkeleton({ count = 4 }) {
  return (
    <div className="listing-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="listing-card skeleton-card" key={index}>
          <div className="skeleton skeleton-image" />
          <div className="listing-body">
            <div className="skeleton skeleton-line skeleton-line-short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line skeleton-line-medium" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function ListingGrid({ listings, featured = false }) {
  return (
    <div className="listing-grid">
      {listings.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} featured={featured} index={index} />
      ))}
    </div>
  )
}
