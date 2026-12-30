import { BriefcaseBusiness, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

const workspaceLabels = {
  admin: 'Admin workspace',
  contributor: 'Contributor space',
  'academic-expert': 'Expert workspace',
  designer: 'Designer workspace',
  vendor: 'Vendor workspace',
}

export function WorkspacePlaceholderPage() {
  const { role } = useParams()
  const title = workspaceLabels[role] ?? 'Workspace'

  return (
    <section className="mx-auto max-w-2xl py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-navy text-white">
          <BriefcaseBusiness aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-navy">{title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          Your role-specific tools will live here. The workspace is ready for the next Kampasi module.
        </p>
        <Link to="/dashboard" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald hover:text-teal-700">
          Return to dashboard <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  )
}
