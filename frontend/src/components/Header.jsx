import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, Menu, Plus, X } from 'lucide-react'
import { useSaved } from '../context/SavedContext.jsx'

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Rehome home">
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
  )
}

export default function Header() {
  const { savedIds } = useSaved()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen)
    return () => document.body.classList.remove('menu-open')
  }, [menuOpen])

  const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

  return (
    <>
      <div className="announcement">
        <span>Good things deserve a second home.</span>
        <span className="announcement-dot" aria-hidden="true" />
        <span>Free to list, easy to love.</span>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <Logo />

          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/shop" className={navClass}>
              Shop
            </NavLink>
            <NavLink to="/sell" className={navClass}>
              Sell an item
            </NavLink>
            <NavLink to="/saved" className={navClass}>
              Saved
              {savedIds.length > 0 && <span className="nav-count">{savedIds.length}</span>}
            </NavLink>
          </nav>

          <div className="header-actions">
            <Link to="/saved" className="icon-button saved-shortcut" aria-label={`Saved items (${savedIds.length})`}>
              <Heart size={19} strokeWidth={1.9} />
              {savedIds.length > 0 && <span className="icon-badge">{savedIds.length}</span>}
            </Link>
            <Link to="/sell" className="button button-primary button-small header-cta">
              <Plus size={17} strokeWidth={2.4} />
              Sell an item
            </Link>
            <button
              type="button"
              className="icon-button menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="mobile-nav" className="mobile-nav">
            <div className="container mobile-nav-inner">
              <NavLink to="/shop" className={navClass}>
                Shop all finds
              </NavLink>
              <NavLink to="/sell" className={navClass}>
                Sell an item
              </NavLink>
              <NavLink to="/saved" className={navClass}>
                Saved items {savedIds.length > 0 ? `(${savedIds.length})` : ''}
              </NavLink>
              <Link to="/sell" className="button button-primary mobile-nav-cta">
                Start selling
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  )
}
