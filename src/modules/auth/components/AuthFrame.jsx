import { ArrowUpRight, CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react'
import { Brand } from '../../../components/shared/Brand'

const benefits = [
  'Study resources made for your campus',
  'Trusted academic and creative support',
  'Food, services and payments in one place',
]

export function AuthFrame({
  children,
  eyebrow,
  title,
  description,
  accountType = 'student',
  showLegalNotice = true,
}) {
  const isVendor = accountType === 'vendor'

  return (
    <main className="min-h-screen bg-offwhite lg:grid lg:grid-cols-[minmax(400px,0.95fr)_1.05fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-navy px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -left-36 top-36 size-[28rem] rounded-full border border-white/10" />
        <div className="absolute -left-16 top-56 size-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-48 -right-36 size-[32rem] rounded-full bg-emerald/20 blur-3xl" />
        <div className="relative z-10"><Brand light to="/login" /></div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-emerald-100">
            <span className="size-2 rounded-full bg-amber" />
            Your campus, connected
          </div>
          <h1 className="max-w-lg text-4xl font-bold leading-[1.12] tracking-tight xl:text-5xl">
            Everything campus life needs, in one place.
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
            Huduma zote za chuo, sehemu moja. Focus on what matters while Kampasi brings your campus closer.
          </p>
          <div className="mt-9 space-y-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-3 text-sm text-slate-200">
                <CheckCircle2 aria-hidden="true" className="size-5 text-emerald-300" />
                {benefit}
              </div>
            ))}
          </div>

          <div className="mt-12 flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </div>
            <div>
              <p className="text-sm font-bold">{isVendor ? 'Built for campus vendors' : 'Made for students'}</p>
              <p className="mt-1 text-xs leading-5 text-slate-300">
                {isVendor
                  ? 'Bring your campus food business closer to the students who need it.'
                  : 'A thoughtful, trusted digital home for your university journey.'}
              </p>
            </div>
            <ArrowUpRight aria-hidden="true" className="ml-auto size-4 text-slate-400" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Kampasi</span>
          <span className="inline-flex items-center gap-2"><GraduationCap className="size-4" /> University life, made easier</span>
        </div>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:justify-center lg:px-12 xl:px-20">
        <div className="mb-10 flex items-center justify-between lg:hidden">
          <Brand to="/login" />
          <span className="max-w-36 text-right text-[10px] font-semibold leading-4 text-slate-500">
            Huduma zote za chuo, sehemu moja
          </span>
        </div>
        <div className="mx-auto w-full max-w-[440px]">
          <div className="mb-8">
            <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-emerald/10 text-emerald lg:hidden">
              <GraduationCap aria-hidden="true" className="size-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald">{eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-[2.1rem]">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          </div>
          {children}
        </div>
        {showLegalNotice && (
          <p className="mx-auto mt-auto pt-10 text-center text-xs text-slate-400 lg:absolute lg:bottom-7 lg:left-1/2 lg:-translate-x-1/2">
            By continuing, you agree to Kampasi’s terms and privacy policy.
          </p>
        )}
      </section>
    </main>
  )
}
