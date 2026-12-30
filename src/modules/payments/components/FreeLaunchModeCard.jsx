import { Power } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { useAuth } from '../../../hooks/useAuth'
import { settingsApi } from '../../../services/endpoints/settingsApi'

export function FreeLaunchModeCard({ onNotify }) {
  const { isFreeLaunchMode, updateFreeLaunchMode } = useAuth()
  const [busy, setBusy] = useState(false)

  async function toggleFreeMode() {
    const nextMode = !isFreeLaunchMode
    const confirmation = nextMode
      ? 'Make all premium materials and features free for every student?'
      : 'Switch to paid mode? Premium materials will require an active Premium subscription.'
    if (!window.confirm(confirmation)) return

    setBusy(true)
    try {
      const response = await settingsApi.toggleFreeLaunchMode()
      const freeLaunchMode = response?.data?.free_launch_mode
        ?? response?.settings?.free_launch_mode
        ?? response?.free_launch_mode
      if (typeof freeLaunchMode !== 'boolean') {
        throw new Error('The server did not return the updated free launch mode.')
      }

      updateFreeLaunchMode(freeLaunchMode)
      onNotify?.(
        freeLaunchMode
          ? 'Free Launch Mode is now on. Premium features are unlocked for all students.'
          : 'Monetization is active. Premium features now require an active subscription.',
      )
    } catch (error) {
      onNotify?.(error.response?.data?.message ?? error.message ?? 'Free launch mode could not be updated.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={`rounded-2xl border p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-5 ${isFreeLaunchMode ? 'border-emerald/25 bg-emerald/[0.04]' : 'border-amber-200 bg-amber-50/60'}`}>
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${isFreeLaunchMode ? 'bg-emerald/10 text-emerald' : 'bg-amber-100 text-amber-800'}`}>
          <Power aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">Monetization &amp; Premium Features Switch</p>
          <h2 className={`mt-1 text-sm font-extrabold ${isFreeLaunchMode ? 'text-emerald' : 'text-amber-900'}`}>
            {isFreeLaunchMode
              ? 'FREE LAUNCH MODE: ON (All Paid/Premium Features Unlocked for Free)'
              : 'MONETIZATION ACTIVE (Premium Paywall Enabled)'}
          </h2>
        </div>
      </div>
      <Button
        type="button"
        loading={busy}
        onClick={toggleFreeMode}
        className={`mt-4 w-full shrink-0 sm:mt-0 sm:w-auto ${isFreeLaunchMode ? 'bg-navy hover:bg-navy/90' : 'bg-emerald hover:bg-emerald/90'}`}
      >
        {isFreeLaunchMode ? 'Switch to Paid Mode' : 'Make All Premium Features Free'}
      </Button>
    </section>
  )
}
