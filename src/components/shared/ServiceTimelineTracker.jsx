import { Check, Circle } from 'lucide-react'

const steps = [
  { label: 'Submitted', statuses: ['submitted'] },
  { label: 'Assigned', statuses: ['assigned'] },
  { label: 'Quoted', statuses: ['quoted', 'accepted'] },
  { label: 'In Progress', statuses: ['in_progress', 'revision_requested'] },
  { label: 'Delivered', statuses: ['delivered'] },
  { label: 'Completed', statuses: ['completed'] },
]

const stepByStatus = new Map(steps.flatMap((step, index) => step.statuses.map((status) => [status, index])))

export function ServiceTimelineTracker({ status }) {
  const activeStep = stepByStatus.get(status) ?? 0
  const isCancelled = status === 'cancelled'

  return (
    <section aria-label="Request progress" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      {isCancelled && (
        <p className="mb-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          This request has been cancelled.
        </p>
      )}
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {steps.map((step, index) => {
          const complete = index < activeStep || status === 'completed'
          const current = index === activeStep && !isCancelled

          return (
            <li key={step.label} aria-current={current ? 'step' : undefined} className="flex items-center gap-2">
              <span className={`grid size-7 shrink-0 place-items-center rounded-full ${complete ? 'bg-emerald text-white' : current ? 'bg-navy text-white' : 'bg-slate-100 text-slate-400'}`}>
                {complete ? <Check aria-hidden="true" className="size-3.5" /> : <Circle aria-hidden="true" className="size-2.5 fill-current" />}
              </span>
              <span className={`text-[10px] font-semibold sm:text-[11px] ${complete || current ? 'text-navy' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </li>
          )
        })}
      </ol>
      {status === 'accepted' && (
        <p className="mt-4 text-xs text-slate-500">The quotation is accepted. Work can begin after payment is confirmed.</p>
      )}
      {status === 'revision_requested' && (
        <p className="mt-4 text-xs text-slate-500">Your revision request is with the provider.</p>
      )}
    </section>
  )
}
