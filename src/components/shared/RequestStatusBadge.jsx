const statusStyles = {
  submitted: 'bg-slate-100 text-slate-700',
  assigned: 'bg-sky-50 text-sky-700',
  quoted: 'bg-violet-50 text-violet-700',
  accepted: 'bg-emerald/10 text-emerald',
  in_progress: 'bg-blue-50 text-blue-700',
  delivered: 'bg-amber/15 text-amber-800',
  revision_requested: 'bg-orange-50 text-orange-700',
  completed: 'bg-emerald/10 text-emerald',
  cancelled: 'bg-rose-50 text-rose-700',
}

const labels = {
  in_progress: 'In progress',
  revision_requested: 'Revision requested',
}

export function RequestStatusBadge({ status }) {
  const label = labels[status] ?? status?.replaceAll('_', ' ') ?? 'Unknown'

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {label}
    </span>
  )
}
