import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ServiceCard({ title, description, path, icon: Icon, tint, marker }) {
  return (
    <Link
      to={path}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald/30 hover:shadow-lg hover:shadow-navy/5"
    >
      <span className="absolute right-4 top-4 text-[10px] font-bold tracking-[0.16em] text-slate-300">{marker}</span>
      <span className={`grid size-12 place-items-center rounded-2xl ${tint}`}>
        <Icon aria-hidden="true" className="size-[22px]" />
      </span>
      <h3 className="mt-5 text-[15px] font-bold tracking-tight text-navy">{title}</h3>
      <p className="mt-1.5 min-h-10 text-xs leading-5 text-slate-500">{description}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald">
        Explore service
        <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
