export function payloadData(payload) {
  return payload?.data?.data ?? payload?.data ?? payload
}

export function entryStatus(entry) {
  if (entry.status) return entry.status
  if (entry.is_verified) return 'approved'
  return entry.rejection_reason ? 'rejected' : 'pending'
}

export function statusLabel(status) {
  if (status === 'approved') return 'Approved & Live'
  if (status === 'rejected') return 'Rejected'
  return 'Pending Review'
}

export function statusClass(status) {
  if (status === 'approved') return 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
  if (status === 'rejected') return 'bg-rose-50 text-rose-700 ring-rose-600/15'
  return 'bg-amber-50 text-amber-800 ring-amber-600/15'
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
