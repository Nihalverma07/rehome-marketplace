import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="logo logo-light" aria-label="Rehome home">
              <span className="logo-mark" aria-hidden="true">
                <svg viewBox="0 0 40 40" fill="none">
                  <path
                    d="M29.8 8.6C18.4 8.6 9.8 14.2 9.8 24c0 2.3.5 4.4 1.5 6.2 2.8-5.5 7.9-9.9 14.3-12-5 2.6-9 6.7-11 11.5 1.9 1.4 4.3 2.1 7 2.1 8.4 0 12-9.1 8.2-23.2Z"
                    fill="currentColor"
                  />
                  <path d="M7.6 32.8c2.6-9.6 10.4-16.7 21.8-19.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
              <span className="logo-word">rehome<span>.</span></span>
            </Link>
            <p>A friendly marketplace for things that still have plenty of life left.</p>
          </div>

          <div className="footer-links">
            <div>
              <h4>Explore</h4>
              <Link to="/shop">Shop all finds</Link>
              <Link to="/shop?category=Furniture">Furniture</Link>
              <Link to="/shop?category=Electronics">Electronics</Link>
              <Link to="/shop?category=Fashion">Fashion</Link>
            </div>
            <div>
              <h4>Sell</h4>
              <Link to="/sell">List an item</Link>
              <Link to="/sell">Seller tips</Link>
              <Link to="/saved">Saved items</Link>
            </div>
            <div>
              <h4>Good to know</h4>
              <span>Safe meetups</span>
              <span>Fair pricing</span>
              <span>Less waste, more stories</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Rehome. Made for second chances.</p>
          <p className="footer-note">
            <Leaf size={15} />
            Buying pre-loved keeps good things in use.
          </p>
        </div>
      </div>
    </footer>
  )
}
