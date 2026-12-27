export function formatPrice(value) {
  const amount = Number(value)
  const hasCents = Math.round(amount * 100) % 100 !== 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function conditionClass(condition = '') {
  return condition.toLowerCase().replace(/\s+/g, '-')
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'instant' })
}
