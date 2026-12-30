import { CheckCircle2, Star, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { paymentsApi } from '../../../services/endpoints/paymentsApi'

export function ReviewModal({ reviewableType, reviewableId, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const response = await paymentsApi.submitReview({
        reviewable_type: reviewableType,
        reviewable_id: reviewableId,
        rating,
        comment: comment.trim() || null,
      })
      setSuccess(true)
      onSubmitted?.(response.data)
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'Your review could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-navy/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="review-modal-title" className="w-full max-w-md rounded-[26px] bg-white p-5 shadow-2xl sm:p-7">
        <header className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700">Share your experience</p>
            <h2 id="review-modal-title" className="mt-1 text-lg font-bold text-navy">{success ? 'Thank you for your review' : 'How did it go?'}</h2>
          </div>
          <button type="button" aria-label="Close review" onClick={onClose} disabled={submitting} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"><X aria-hidden="true" className="size-5" /></button>
        </header>

        {success ? (
          <div className="mt-5 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald/10 text-emerald"><CheckCircle2 aria-hidden="true" className="size-6" /></span>
            <p className="mt-3 text-sm text-slate-500">Your feedback helps students find trusted campus providers.</p>
            <Button type="button" onClick={onClose} className="mt-5 w-full">Done</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <fieldset>
              <legend className="text-xs font-semibold text-slate-700">Your rating</legend>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button type="button" key={value} aria-label={`${value} star${value === 1 ? '' : 's'}`} aria-pressed={rating === value} onClick={() => setRating(value)} className={`grid size-10 place-items-center rounded-lg ${rating >= value ? 'text-amber-500' : 'text-slate-300'}`}>
                    <Star aria-hidden="true" className={`size-6 ${rating >= value ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Comment <span className="font-normal text-slate-400">(optional)</span></span>
              <textarea rows="3" maxLength={5000} value={comment} onChange={(event) => setComment(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-navy focus:border-emerald focus:outline-none focus:ring-4 focus:ring-emerald/10" placeholder="Share a helpful note…" />
            </label>
            {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>Skip for now</Button>
              <Button type="submit" loading={submitting}>Submit review</Button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
