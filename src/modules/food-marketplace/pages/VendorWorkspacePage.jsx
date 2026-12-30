import {
  CheckCircle2,
  ChefHat,
  Clock3,
  ImagePlus,
  PackageCheck,
  Plus,
  Store,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { foodApi } from '../../../services/endpoints/foodApi'

function records(payload) {
  const result = payload?.data?.data ?? payload?.data ?? payload
  return Array.isArray(result) ? result : []
}

function entity(payload) {
  return payload?.data?.data ?? payload?.data ?? payload
}

function money(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? `TSh ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 })}` : '—'
}

const transitionActions = {
  pending: [{ status: 'accepted', label: 'Accept' }, { status: 'rejected', label: 'Reject' }],
  accepted: [{ status: 'preparing', label: 'Start preparing' }],
  preparing: [{ status: 'ready', label: 'Mark ready' }],
  ready: [{ status: 'completed', label: 'Complete order' }],
}

const initialForm = { name: '', description: '', price: '', food_category_id: '', preparation_minutes: '', is_available: true }

export function VendorWorkspacePage() {
  const [tab, setTab] = useState('orders')
  const [vendor, setVendor] = useState(null)
  const [orders, setOrders] = useState([])
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingItem, setEditingItem] = useState(null)
  const [image, setImage] = useState(null)
  const [rejecting, setRejecting] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [profileResponse, orderResponse, itemResponse, categoryResponse] = await Promise.all([
        foodApi.getVendorProfile(),
        foodApi.getVendorOrders(),
        foodApi.getVendorMenuItems(),
        foodApi.getCategories(),
      ])
      setVendor(entity(profileResponse))
      setOrders(records(orderResponse))
      setItems(records(itemResponse))
      setCategories(records(categoryResponse))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Vendor workspace could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadWorkspace, 0)
    return () => window.clearTimeout(timer)
  }, [loadWorkspace])

  async function toggleStore() {
    setBusy('store')
    setError('')
    try {
      setVendor(entity(await foodApi.toggleVendorOpen()))
      setNotice('Store status updated.')
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Store status could not be updated.')
    } finally {
      setBusy('')
    }
  }

  async function updateOrder(order, status, reason = '') {
    setBusy(`order-${order.id}`)
    setError('')
    try {
      await foodApi.updateOrderStatus(order.id, status, reason)
      setRejecting(null)
      setRejectionReason('')
      setNotice(`Order updated: ${status.replaceAll('_', ' ')}.`)
      setOrders(records(await foodApi.getVendorOrders()))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Order status could not be updated.')
    } finally {
      setBusy('')
    }
  }

  function editItem(item) {
    setEditingItem(item)
    setImage(null)
    setForm({
      name: item.name ?? '',
      description: item.description ?? '',
      price: item.price ?? '',
      food_category_id: item.food_category_id ?? item.category?.id ?? '',
      preparation_minutes: item.preparation_minutes ?? '',
      is_available: Boolean(item.is_available),
    })
    setTab('menu')
  }

  function resetForm() {
    setEditingItem(null)
    setImage(null)
    setForm(initialForm)
  }

  async function saveItem(event) {
    event.preventDefault()
    setBusy('menu')
    setError('')
    try {
      const data = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          data.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value))
        }
      })
      if (image) data.append('image', image)
      if (editingItem) await foodApi.updateMenuItem(editingItem.id, data)
      else await foodApi.createMenuItem(data)
      resetForm()
      setNotice(editingItem ? 'Menu item updated.' : 'Menu item added.')
      setItems(records(await foodApi.getVendorMenuItems()))
    } catch (requestError) {
      const validationMessage = Object.values(requestError.response?.data?.errors ?? {}).flat()[0]
      setError(validationMessage ?? requestError.response?.data?.message ?? 'Menu item could not be saved.')
    } finally {
      setBusy('')
    }
  }

  async function removeItem(item) {
    if (!window.confirm(`Delete "${item.name}" from your menu?`)) return
    setBusy(`delete-${item.id}`)
    try {
      await foodApi.deleteMenuItem(item.id)
      setItems((current) => current.filter((entry) => entry.id !== item.id))
      setNotice('Menu item removed.')
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Menu item could not be deleted.')
    } finally {
      setBusy('')
    }
  }

  if (loading) return <div className="space-y-4" aria-label="Loading vendor workspace"><div className="h-28 animate-pulse rounded-2xl bg-white" /><div className="h-80 animate-pulse rounded-2xl bg-white" /></div>

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-navy to-[#164b51] p-5 text-white sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl bg-white/10 text-amber"><Store aria-hidden="true" className="size-6" /></span><div><p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Vendor workspace</p><h2 className="mt-1 text-lg font-bold">{vendor?.business_name ?? 'Your store'}</h2><p className="mt-1 text-xs text-slate-300">{vendor?.location_on_campus ?? vendor?.location ?? 'Campus location'}</p></div></div>
        <Button type="button" variant={vendor?.is_open ? 'secondary' : 'primary'} loading={busy === 'store'} onClick={toggleStore} className={vendor?.is_open ? 'border-white/20 bg-white/10 text-white hover:bg-white/20' : ''}><span className={`size-2 rounded-full ${vendor?.is_open ? 'bg-emerald-300' : 'bg-slate-400'}`} /> {vendor?.is_open ? 'Store open · Close store' : 'Store closed · Open store'}</Button>
      </header>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div>}
      {notice && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-4 py-3 text-xs text-emerald"><CheckCircle2 aria-hidden="true" className="size-4" />{notice}<button type="button" onClick={() => setNotice('')} className="ml-auto">Dismiss</button></div>}

      <div className="flex gap-2 border-b border-slate-200">
        <button type="button" onClick={() => setTab('orders')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'orders' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>Incoming &amp; Active Orders <span className="ml-1 rounded-full bg-slate-100 px-1.5 py-0.5">{orders.length}</span></button>
        <button type="button" onClick={() => setTab('menu')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'menu' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>Menu Management</button>
      </div>

      {tab === 'orders' ? orders.length ? <div className="space-y-3">{orders.map((order) => (
        <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row"><div><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-navy">{order.order_number ?? `Order #${order.id}`}</h3><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold capitalize text-slate-600">{order.status?.replaceAll('_', ' ')}</span></div><p className="mt-1 text-xs text-slate-500">{order.student?.name ?? 'Student'} · {order.fulfillment_type ?? 'pickup'} · {order.created_at ? new Date(order.created_at).toLocaleString() : ''}</p><p className="mt-1 text-xs text-slate-500">{order.delivery_address ?? ''}</p></div><p className="text-sm font-extrabold text-navy">{money(order.total_amount)}</p></div>
          <ul className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3">{(order.items ?? []).map((line, index) => <li key={line.id ?? index} className="flex justify-between gap-3 text-[11px] text-slate-600"><span>{line.quantity}× {line.food_item?.name ?? line.name ?? 'Menu item'}</span><span>{money(line.subtotal ?? Number(line.price ?? 0) * Number(line.quantity ?? 1))}</span></li>)}</ul>
          {transitionActions[order.status]?.length > 0 && <div className="mt-3 flex flex-wrap justify-end gap-2">{transitionActions[order.status].map(({ status, label }) => <Button type="button" key={status} variant={status === 'rejected' ? 'secondary' : 'primary'} loading={busy === `order-${order.id}`} onClick={() => status === 'rejected' ? setRejecting(order) : updateOrder(order, status)} className="min-h-9 px-3 text-[11px]">{status === 'completed' && <PackageCheck aria-hidden="true" className="size-3.5" />}{label}</Button>)}</div>}
        </article>
      ))}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><Clock3 aria-hidden="true" className="mx-auto size-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No active orders</p><p className="mt-1 text-xs text-slate-500">Incoming campus orders will appear here.</p></div>
        : <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold text-navy">Your menu</h3><p className="mt-1 text-[10px] text-slate-500">Edit availability or update item details.</p></div><span className="grid size-9 place-items-center rounded-xl bg-orange-50 text-orange-700"><ChefHat aria-hidden="true" className="size-4" /></span></div>
            {items.length ? <div className="mt-4 divide-y divide-slate-100">{items.map((item) => <article key={item.id} className="flex items-center gap-3 py-3">
              {item.image_url || item.image_path ? <img src={item.image_url ?? item.image_path} alt="" className="size-12 rounded-lg object-cover" /> : <span className="grid size-12 place-items-center rounded-lg bg-slate-50 text-slate-400"><ChefHat aria-hidden="true" className="size-5" /></span>}
              <div className="min-w-0 flex-1"><h4 className="truncate text-xs font-bold text-navy">{item.name}</h4><p className="mt-1 text-[10px] text-slate-500">{item.category?.name ?? 'Menu item'} · {money(item.price)} · {item.is_available ? 'Available' : 'Unavailable'}</p></div>
              <Button type="button" variant="secondary" onClick={() => editItem(item)} className="min-h-8 px-2.5 text-[10px]">Edit</Button>
              <button type="button" disabled={busy === `delete-${item.id}`} onClick={() => removeItem(item)} aria-label={`Delete ${item.name}`} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"><Trash2 aria-hidden="true" className="size-4" /></button>
            </article>)}</div> : <p className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">Add your first item to start building your menu.</p>}
          </section>
          <form onSubmit={saveItem} className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between"><div><h3 className="text-sm font-bold text-navy">{editingItem ? 'Edit menu item' : 'Add menu item'}</h3><p className="mt-1 text-[10px] text-slate-500">Menu details and availability.</p></div>{editingItem && <button type="button" aria-label="Cancel editing" onClick={resetForm} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X aria-hidden="true" className="size-4" /></button>}</div>
            <label className="block space-y-1 text-[10px] font-bold text-slate-500">Item name<input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" /></label>
            <label className="block space-y-1 text-[10px] font-bold text-slate-500">Description<textarea rows="2" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-navy" /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-[10px] font-bold text-slate-500">Price (TZS)<input type="number" min="1" step="1" required value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" /></label>
              <label className="block space-y-1 text-[10px] font-bold text-slate-500">Category<select required value={form.food_category_id} onChange={(event) => setForm((current) => ({ ...current, food_category_id: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy"><option value="">Select</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            </div>
            <label className="block space-y-1 text-[10px] font-bold text-slate-500">Preparation time (minutes)<input type="number" min="1" value={form.preparation_minutes} onChange={(event) => setForm((current) => ({ ...current, preparation_minutes: event.target.value }))} className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" /></label>
            <label className="flex min-h-10 items-center gap-2 rounded-lg bg-slate-50 px-3 text-xs font-semibold text-slate-600"><input type="checkbox" checked={form.is_available} onChange={(event) => setForm((current) => ({ ...current, is_available: event.target.checked }))} className="accent-emerald" /> Available to order</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500"><ImagePlus aria-hidden="true" className="size-5 text-emerald" /><span className="min-w-0 flex-1 truncate">{image?.name ?? 'Add item image (JPG, PNG, WEBP up to 5 MB)'}</span><input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} className="sr-only" /></label>
            {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
            <Button type="submit" loading={busy === 'menu'} className="w-full"><Plus aria-hidden="true" className="size-4" />{editingItem ? 'Save changes' : 'Add to menu'}</Button>
          </form>
        </div>}

      {rejecting && <div className="fixed inset-0 z-[80] grid place-items-center bg-navy/55 p-4"><section role="dialog" aria-modal="true" aria-labelledby="reject-order-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"><div className="flex items-center justify-between"><h2 id="reject-order-title" className="text-sm font-bold text-navy">Reject order</h2><button type="button" onClick={() => setRejecting(null)} aria-label="Close rejection form"><X className="size-4" /></button></div><p className="mt-2 text-xs text-slate-500">Add a brief reason so the student understands.</p><textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} rows="3" maxLength="1000" className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm" /><div className="mt-4 flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setRejecting(null)}>Cancel</Button><Button type="button" disabled={!rejectionReason.trim()} loading={busy === `order-${rejecting.id}`} onClick={() => updateOrder(rejecting, 'rejected', rejectionReason.trim())}>Reject order</Button></div></section></div>}
    </div>
  )
}
