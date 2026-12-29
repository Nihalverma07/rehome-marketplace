import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SavedProvider } from './context/SavedContext.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import BackToTop from './components/BackToTop.jsx'
import HomePage from './pages/HomePage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ItemDetailPage from './pages/ItemDetailPage.jsx'
import SellPage from './pages/SellPage.jsx'
import SavedPage from './pages/SavedPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <SavedProvider>
        <ScrollProgress />
        <ScrollToTop />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="app-shell">
          <Header />
          <main id="main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/items/:id" element={<ItemDetailPage />} />
              <Route path="/sell" element={<SellPage />} />
              <Route path="/saved" element={<SavedPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <BackToTop />
      </SavedProvider>
    </BrowserRouter>
  )
}
