import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Brand({ light = false, compact = false, to = '/dashboard' }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2.5 ${light ? 'text-white' : 'text-navy'}`}
      aria-label="Kampasi home"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-emerald text-white shadow-lg shadow-emerald/20">
        <GraduationCap aria-hidden="true" className="size-6" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="text-left leading-tight">
          <span className="block text-lg font-extrabold tracking-tight">kampasi</span>
          <span className={`block text-[9px] font-semibold tracking-[0.04em] ${light ? 'text-slate-300' : 'text-slate-500'}`}>
            Huduma zote za chuo, sehemu moja
          </span>
        </span>
      )}
    </Link>
  )
}
