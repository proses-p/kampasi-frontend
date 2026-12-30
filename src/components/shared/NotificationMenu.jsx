import { Bell, Check, CheckCheck, LoaderCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { endpoints } from '../../services/endpoints'

function getNotifications(payload) {
  return Array.isArray(payload?.data?.data) ? payload.data.data : []
}

export function NotificationMenu() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const rootRef = useRef(null)

  useEffect(() => {
    let active = true
    api.get(endpoints.notifications)
      .then(({ data }) => {
        if (!active) return
        setNotifications(getNotifications(data))
        setUnreadCount(data.unread_count ?? 0)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message ?? 'Notifications couldn’t be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    function dismiss(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', dismiss)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', dismiss)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  async function markAllRead() {
    setError('')
    try {
      await api.patch(`${endpoints.notifications}/read-all`)
      setUnreadCount(0)
      setNotifications((current) => current.map((item) => ({ ...item, read_at: item.read_at ?? new Date().toISOString() })))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Couldn’t mark notifications as read.')
    }
  }

  async function markRead(notification) {
    if (notification.read_at) return
    try {
      await api.patch(`${endpoints.notifications}/${notification.id}/read`)
      setNotifications((current) => current.map((item) => (
        item.id === notification.id ? { ...item, read_at: new Date().toISOString() } : item
      )))
      setUnreadCount((current) => Math.max(0, current - 1))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Couldn’t update this notification.')
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        className="relative grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
      >
        <Bell aria-hidden="true" className="size-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-offwhite bg-amber px-1 text-[9px] font-extrabold leading-none text-navy">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-navy/10"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
            <div>
              <h2 className="text-sm font-bold text-navy">Notifications</h2>
              <p className="mt-0.5 text-xs text-slate-500">{unreadCount} unread</p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0 || loading}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-emerald hover:bg-emerald/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck aria-hidden="true" className="size-3.5" />
              Mark all read
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500">
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-emerald" />
                Loading notifications…
              </div>
            ) : error ? (
              <div className="px-4 py-7 text-center text-sm text-rose-600" role="alert">{error}</div>
            ) : notifications.length ? (
              <ul>
                {notifications.slice(0, 7).map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => markRead(notification)}
                      className={`flex w-full gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50 ${notification.read_at ? '' : 'bg-emerald/[0.035]'}`}
                    >
                      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.read_at ? 'bg-slate-200' : 'bg-emerald'}`} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <span className="truncate">{notification.title}</span>
                          {!notification.read_at && <span className="size-1.5 shrink-0 rounded-full bg-amber" />}
                        </span>
                        <span className="mt-1 block line-clamp-2 text-xs leading-5 text-slate-500">{notification.body}</span>
                        <span className="mt-1.5 block text-[10px] font-medium text-slate-400">
                          {notification.created_at ? new Date(notification.created_at).toLocaleString() : 'Just now'}
                        </span>
                      </span>
                      {notification.read_at && <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald" />}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-5 py-9 text-center">
                <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                  <Bell aria-hidden="true" className="size-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-700">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500">We’ll let you know when something needs your attention.</p>
              </div>
            )}
          </div>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-bold text-emerald hover:bg-slate-50"
          >
            View account
          </Link>
        </section>
      )}
    </div>
  )
}
