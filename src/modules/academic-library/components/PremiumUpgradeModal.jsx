import { LockKeyhole, Sparkles, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '../../../components/ui/Button'
import { usePaymentCheckout } from '../../payments/usePaymentCheckout'

export function PremiumUpgradeModal({ open, onClose }) {
  const { openCheckout } = usePaymentCheckout()
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const previousFocus = document.activeElement
    closeButtonRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), a[href]')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="premium-title"
        className="relative w-full max-w-md overflow-hidden rounded-[26px] border border-white/60 bg-white p-6 shadow-2xl sm:p-8"
      >
        <div className="absolute -right-14 -top-20 size-48 rounded-full bg-amber/10 blur-2xl" />
        <button ref={closeButtonRef} type="button" onClick={onClose} aria-label="Close premium offer" className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X aria-hidden="true" className="size-5" />
        </button>
        <span className="relative grid size-14 place-items-center rounded-2xl bg-amber/15 text-amber-700">
          <LockKeyhole aria-hidden="true" className="size-6" />
        </span>
        <p className="relative mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-800">
          <Sparkles aria-hidden="true" className="size-3.5" /> Premium library
        </p>
        <h2 id="premium-title" className="relative mt-3 text-2xl font-bold tracking-tight text-navy">Unlock this study resource</h2>
        <p className="relative mt-2 text-sm leading-6 text-slate-500">
          Get access to premium past papers, notes and more with a Kampasi Premium membership.
        </p>
        <div className="relative mt-5 rounded-2xl border border-amber/20 bg-amber/[0.06] p-4">
          <p className="text-sm font-bold text-navy">TSh 3,000 <span className="font-medium text-slate-500">/ month</span></p>
          <p className="mt-1 text-xs text-slate-500">Premium access for your campus journey.</p>
        </div>
        <div className="relative mt-6 grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            onClick={() => {
              onClose()
              openCheckout({
                payableType: 'PremiumSubscription',
                payableId: null,
                amount: 3000,
                title: 'Kampasi Premium · 1 month',
              })
            }}
          >
            Upgrade to Premium
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>Maybe later</Button>
        </div>
      </section>
    </div>
  )
}
