const API_BASE = import.meta.env.VITE_API_URL ?? ''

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
    const error = new Error('Cannot reach the marketplace API. Make sure the backend is running on port 8080.')
    error.status = 0
    throw error
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const error = new Error(body?.message ?? `The request failed (${response.status}).`)
    error.status = response.status
    error.errors = body?.errors ?? {}
    throw error
  }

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
