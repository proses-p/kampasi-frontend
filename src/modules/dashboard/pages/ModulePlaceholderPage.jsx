import { ArrowLeft, ArrowRight, Construction, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ModulePlaceholderPage({ title, description }) {
  return (
    <section className="mx-auto max-w-3xl py-8 sm:py-14">
      <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-12 sm:py-14">
        <div className="absolute -right-16 -top-20 size-56 rounded-full bg-emerald/5 blur-2xl" />
        <span className="relative mx-auto grid size-16 place-items-center rounded-[22px] bg-emerald/10 text-emerald">
          <Construction aria-hidden="true" className="size-7" />
        </span>
        <div className="relative mt-6 inline-flex items-center gap-1.5 rounded-full bg-amber/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-800">
          <Sparkles aria-hidden="true" className="size-3.5" /> Coming soon
        </div>
        <h2 className="relative mt-4 text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
        <p className="relative mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">{description}</p>
        <p className="relative mx-auto mt-2 max-w-md text-xs leading-5 text-slate-400">
          We’re preparing a smoother way to manage this part of campus life. Check back soon.
        </p>
        <Link to="/dashboard" className="relative mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to dashboard
          <ArrowRight aria-hidden="true" className="ml-1 size-4" />
        </Link>
      </div>
    </section>
  )
}
