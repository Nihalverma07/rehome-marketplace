import { demoListings } from './data/demoListings.js'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

// Fallback catalogue while the demo API is unreachable (module-local copy so
// newly created listings survive page navigation in this session).
const demoStore = [...demoListings]
const demoInquiries = []

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function demoError(message, status) {
  const error = new Error(message)
  error.status = status
  error.demo = true
  return error
}

async function demoRequest(path, { method = 'GET', body } = {}) {
  await delay(280) // keep loading states and skeletons visible, like the real API

  if (path === '/api/listings' && method === 'POST') {
    const payload = JSON.parse(body)
    const now = new Date().toISOString()
    const listing = {
      id: Math.max(0, ...demoStore.map((item) => item.id)) + 1,
      featured: false,
      status: 'AVAILABLE',
      views: 1,
      createdAt: now,
      ...payload,
    }
    demoStore.unshift(listing)
    return listing
  }

  const listingMatch = path.match(/^\/api\/listings\/(\d+)$/)
  if (listingMatch && method === 'GET') {
    const listing = demoStore.find((item) => item.id === Number(listingMatch[1]))
    if (!listing) throw demoError('This listing could not be found.', 404)
    listing.views += 1
    return listing
  }

  const inquiryMatch = path.match(/^\/api\/listings\/(\d+)\/inquiries$/)
  if (inquiryMatch && method === 'POST') {
    const listing = demoStore.find((item) => item.id === Number(inquiryMatch[1]))
    if (!listing) throw demoError('This listing could not be found.', 404)
    const payload = JSON.parse(body)
    const inquiry = { id: demoInquiries.length + 1, listingId: listing.id, ...payload }
    demoInquiries.push(inquiry)
    return { id: inquiry.id, message: 'Your message was sent to the seller.' }
  }

  // GET /api/listings (with query params)
  const url = new URL(path, 'http://demo.local')
  const search = (url.searchParams.get('search') ?? '').trim().toLowerCase()
  const category = (url.searchParams.get('category') ?? '').trim()
  const sort = url.searchParams.get('sort') ?? 'newest'
  const featured = url.searchParams.get('featured')

  let items = [...demoStore]
  if (search) {
    items = items.filter((item) =>
      [item.title, item.category, item.description, item.location]
        .join(' ')
        .toLowerCase()
        .includes(search),
    )
  }
  if (category) items = items.filter((item) => item.category === category)
  if (featured !== null) items = items.filter((item) => item.featured === (featured === 'true'))

  if (sort === 'price-asc') items.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price)
  else items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return items
}

// true when the Spring Boot API answered at least once this session.
let apiConfirmed = false

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    })
  } catch {
    // Network failure: serve the demo catalogue so the site still works.
    return demoRequest(path, options)
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    // 5xx from the dev proxy (backend not running) — serve the demo catalogue.
    if (response.status >= 500) {
      return demoRequest(path, options)
    }
    const error = new Error(body?.message ?? `The request failed (${response.status}).`)
    error.status = response.status
    error.errors = body?.errors ?? {}
    throw error
  }

  apiConfirmed = true
  return body
}

export function fetchListings({ search = '', category = '', sort = 'newest', featured, limit } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (category) params.set('category', category)
  if (sort) params.set('sort', sort)
  if (featured !== undefined) params.set('featured', featured)
  const query = params.toString()
  return request(`/api/listings${query ? `?${query}` : ''}`).then((items) =>
    limit ? items.slice(0, limit) : items,
  )
}

export function fetchListing(id) {
  return request(`/api/listings/${id}`)
}

export function createListing(payload) {
  return request('/api/listings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function sendInquiry(id, payload) {
  return request(`/api/listings/${id}/inquiries`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function isDemoMode() {
  return !apiConfirmed
}
