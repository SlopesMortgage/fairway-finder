export const formatCounty = (c: string) =>
  c.replace(/_county$/, '').split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' ') + ' County'

export const formatCourseType = (t: string) =>
  t.split('_').map(w => w[0].toUpperCase() + w.slice(1)).join('-')

export function formatTeeTime(t: string): string {
  const [h, m] = t.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

export function formatPrice(n: number | null): string {
  return n == null ? '' : `$${n.toFixed(0)}`
}

export function formatTimeSince(iso: string): string {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  return h === 1 ? '1 hr ago' : `${h} hrs ago`
}

export function formatDateLabel(isoDate: string): string {
  // "2026-06-17" → "Tue, Jun 17"
  const [y, mo, d] = isoDate.split('-').map(Number)
  const date = new Date(y, mo - 1, d)
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
