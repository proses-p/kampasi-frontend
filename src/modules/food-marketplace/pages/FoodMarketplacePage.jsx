import {
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Clock3,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { usePaymentCheckout } from '../../payments/usePaymentCheckout'
import { ReviewModal } from '../../payments/components/ReviewModal'
import { foodApi } from '../../../services/endpoints/foodApi'

function records(payload) {
  const result = payload?.data?.data ?? payload?.data ?? payload
  return Array.isArray(result) ? result : []
}

function record(payload) {
  return payload?.data?.data ?? payload?.data ?? payload
}

function money(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? `TSh ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 })}` : 'Price unavailable'
}

function OrderStatus({ status }) {
  const statusStyles = {
    pending: 'bg-amber-50 text-amber-800',
    accepted: 'bg-sky-50 text-sky-700',
    preparing: 'bg-violet-50 text-violet-700',
    ready: 'bg-emerald/10 text-emerald',
    completed: 'bg-emerald/10 text-emerald',
    rejected: 'bg-rose-50 text-rose-700',
    cancelled: 'bg-slate-100 text-slate-500',
  }
  const steps = ['pending', 'accepted', 'preparing', 'ready', 'completed']
  const index = steps.indexOf(status)

  return (
    <div>
      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[status] ?? statusStyles.pending}`}>{status?.replaceAll('_', ' ')}</span>
      {index >= 0 && (
        <div className="mt-2 flex items-center gap-1" aria-label={`Order progress: ${status}`}>
          {steps.map((step, stepIndex) => <span key={step} title={step.replaceAll('_', ' ')} className={`h-1 flex-1 rounded-full ${stepIndex <= index ? 'bg-emerald' : 'bg-slate-100'}`} />)}
        </div>
      )}
    </div>
  )
}

function VendorCard({ vendor, onSelect }) {
  const name = vendor.business_name ?? vendor.name ?? 'Campus vendor'
  return (
    <button type="button" onClick={() => onSelect(vendor)} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald/30 hover:shadow-md">
      <div className="flex aspect-[16/8] items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-emerald/10 text-orange-700">
        {vendor.logo_url || vendor.logo ? <img src={vendor.logo_url ?? vendor.logo} alt="" className="h-full w-full object-cover" /> : <ChefHat aria-hidden="true" className="size-12 opacity-70" />}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-navy">{name}</h3>
            <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-slate-500"><MapPin aria-hidden="true" className="size-3.5 shrink-0" />{vendor.location ?? vendor.campus_location ?? 'Campus'}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold ${vendor.is_open ? 'bg-emerald/10 text-emerald' : 'bg-slate-100 text-slate-500'}`}>{vendor.is_open ? 'Open now' : 'Closed'}</span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600"><Star aria-hidden="true" className="size-3.5 fill-amber text-amber" />{Number(vendor.average_rating ?? vendor.rating ?? 0).toFixed(1)}</span>
          <span className="flex gap-1.5">
            {vendor.supports_pickup !== false && <span className="rounded-md bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-500">Pickup</span>}
            {vendor.supports_delivery && <span className="inline-flex items-center gap-1 rounded-md bg-slate-50 px-2 py-1 text-[9px] font-semibold text-slate-500"><Truck aria-hidden="true" className="size-3" /> Delivery</span>}
          </span>
        </div>
      </div>
    </button>
  )
}

export function FoodMarketplacePage() {
  const { openCheckout } = usePaymentCheckout()
  const [tab, setTab] = useState('vendors')
  const [vendors, setVendors] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])
  const [selectedVendor, setSelectedVendor] = useState(null)
  const [menuGroups, setMenuGroups] = useState([])
  const [cart, setCart] = useState({ vendorId: null, items: [] })
  const [search, setSearch] = useState('')
  const [openOnly, setOpenOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [action, setAction] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [fulfillment, setFulfillment] = useState('pickup')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('mobile_money')
  const [reviewOrder, setReviewOrder] = useState(null)

  const loadVendors = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [vendorResponse, categoryResponse] = await Promise.all([
        foodApi.getVendors({ search: search || undefined, is_open: openOnly ? 1 : undefined, per_page: 30 }),
        foodApi.getCategories(),
      ])
      setVendors(records(vendorResponse))
      setCategories(records(categoryResponse))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Campus vendors could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [openOnly, search])

  const loadOrders = useCallback(async () => {
    setOrdersLoading(true)
    try {
      const response = await foodApi.getMyOrders()
      setOrders(records(response))
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Your food orders could not be loaded.')
    } finally {
      setOrdersLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadVendors, 250)
    return () => window.clearTimeout(timer)
  }, [loadVendors])

  useEffect(() => {
    if (tab !== 'orders') return undefined
    const timer = window.setTimeout(loadOrders, 0)
    return () => window.clearTimeout(timer)
  }, [loadOrders, tab])

  async function selectVendor(vendor) {
    setAction('menu')
    setError('')
    setNotice('')
    try {
      const response = await foodApi.getVendorMenu(vendor.id)
      const details = record(response)
      setSelectedVendor(details)
      setMenuGroups(details.food_items ?? details.menu ?? [])
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'This vendor menu could not be loaded.')
    } finally {
      setAction('')
    }
  }

  function addToCart(vendor, item) {
    if (!vendor.is_open) {
      setNotice('This vendor is closed right now.')
      return
    }
    if (cart.vendorId && String(cart.vendorId) !== String(vendor.id)) {
      setNotice('Your cart already has items from another vendor. Clear it before ordering from this vendor.')
      return
    }
    setNotice('')
    setCart((current) => {
      const existing = current.items.find((line) => String(line.food_item_id) === String(item.id))
      return {
        vendorId: vendor.id,
        items: existing
          ? current.items.map((line) => String(line.food_item_id) === String(item.id) ? { ...line, quantity: line.quantity + 1 } : line)
          : [...current.items, { food_item_id: item.id, quantity: 1, item }],
      }
    })
  }

  function changeQuantity(itemId, difference) {
    setCart((current) => {
      const items = current.items
        .map((line) => String(line.food_item_id) === String(itemId) ? { ...line, quantity: line.quantity + difference } : line)
        .filter((line) => line.quantity > 0)
      return { vendorId: items.length ? current.vendorId : null, items }
    })
  }

  const cartTotal = useMemo(() => cart.items.reduce((sum, line) => sum + Number(line.item.price ?? 0) * line.quantity, 0), [cart.items])

  async function placeOrder(event) {
    event.preventDefault()
    if (!cart.items.length) return
    if (fulfillment === 'delivery' && !deliveryAddress.trim()) {
      setNotice('Enter your hostel or room location for delivery.')
      return
    }
    setAction('order')
    setError('')
    try {
      const response = await foodApi.placeOrder({
        vendor_id: cart.vendorId,
        items: cart.items.map(({ food_item_id, quantity }) => ({ food_item_id, quantity })),
        fulfillment_type: fulfillment,
        ...(fulfillment === 'delivery' ? { delivery_address: deliveryAddress.trim() } : {}),
        payment_method: paymentMethod,
      })
      const order = record(response)
      setCart({ vendorId: null, items: [] })
      setSelectedVendor(null)
      setDeliveryAddress('')
      setNotice(`Order ${order.order_number ?? `#${order.id}`} placed successfully.`)
      setTab('orders')
      if (order.id) {
        openCheckout({
          payableType: 'FoodOrder',
          payableId: order.id,
          amount: order.total_amount ?? cartTotal,
          title: `Food order ${order.order_number ?? `#${order.id}`}`,
          defaultMethod: paymentMethod,
          onCompleted: loadOrders,
        })
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? 'Your food order could not be placed.')
    } finally {
      setAction('')
    }
  }

  async function cancelOrder(orderId) {
    setAction(`cancel-${orderId}`)
    try {
      await foodApi.cancelOrder(orderId)
      setNotice('Your order has been cancelled.')
      await loadOrders()
    } catch (requestError) {
      setNotice(requestError.response?.data?.message ?? 'This order could not be cancelled.')
    } finally {
      setAction('')
    }
  }

  function payForOrder(order) {
    openCheckout({
      payableType: 'FoodOrder',
      payableId: order.id,
      amount: order.total_amount,
      title: `Food order ${order.order_number ?? `#${order.id}`}`,
      defaultMethod: order.payment_method === 'cash' ? 'cash' : 'mobile_money',
      onCompleted: loadOrders,
    })
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald">Campus food</p><h2 className="mt-1 text-2xl font-bold tracking-tight text-navy">Food Marketplace</h2><p className="mt-1 text-sm text-slate-500">Order from verified campus vendors for pickup or delivery.</p></div>
        {cart.items.length > 0 && <button type="button" onClick={() => setSelectedVendor((current) => current ?? { id: cart.vendorId })} className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-navy px-4 text-xs font-bold text-white sm:self-auto"><ShoppingBag aria-hidden="true" className="size-4" /> Cart <span className="grid size-5 place-items-center rounded-full bg-amber text-[10px] text-navy">{cart.items.reduce((sum, line) => sum + line.quantity, 0)}</span></button>}
      </header>

      {notice && <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/[0.05] px-4 py-3 text-xs text-emerald"><CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />{notice}<button type="button" onClick={() => setNotice('')} className="ml-auto">Dismiss</button></div>}
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}<button type="button" onClick={() => setError('')} className="ml-3 font-bold">Dismiss</button></div>}

      <div className="flex gap-2 border-b border-slate-200">
        <button type="button" onClick={() => setTab('vendors')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'vendors' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>Campus Vendors</button>
        <button type="button" onClick={() => setTab('orders')} className={`border-b-2 px-3 py-3 text-xs font-bold ${tab === 'orders' ? 'border-emerald text-emerald' : 'border-transparent text-slate-500'}`}>My Food Orders</button>
      </div>

      {tab === 'vendors' ? (
        <>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1"><span className="sr-only">Search vendors</span><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search campus vendors…" className="min-h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-navy" /></label>
            <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600"><input type="checkbox" checked={openOnly} onChange={(event) => setOpenOnly(event.target.checked)} className="accent-emerald" /> Open now</label>
          </div>
          {categories.length > 0 && <p className="sr-only">Food categories: {categories.map((category) => category.name).join(', ')}</p>}
          {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div>
            : vendors.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{vendors.map((vendor) => <VendorCard key={vendor.id} vendor={vendor} onSelect={selectVendor} />)}</div>
              : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><ChefHat aria-hidden="true" className="mx-auto size-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No vendors found</p><p className="mt-1 text-xs text-slate-500">Try a different search or check back later.</p></div>}
        </>
      ) : (
        ordersLoading ? <div className="space-y-3">{[1, 2].map((item) => <div key={item} className="h-32 animate-pulse rounded-2xl bg-white" />)}</div>
          : orders.length ? <div className="space-y-3">{orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-navy">{order.vendor?.business_name ?? order.vendor_name ?? 'Campus order'}</h3><span className="text-[10px] font-semibold text-slate-400">{order.order_number ?? `#${order.id}`}</span></div>
                  <p className="mt-1 text-xs text-slate-500">{(order.items ?? []).map((line) => `${line.quantity}× ${line.food_item?.name ?? line.name ?? 'Item'}`).join(' · ') || 'Order items'}</p>
                  <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-400"><Clock3 aria-hidden="true" className="size-3" />{order.created_at ? new Date(order.created_at).toLocaleString() : 'Recently placed'} · {order.fulfillment_type ?? 'pickup'}</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><OrderStatus status={order.status} /><p className="text-sm font-extrabold text-navy">{money(order.total_amount)}</p></div>
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                {order.status === 'pending' && <Button type="button" variant="secondary" loading={action === `cancel-${order.id}`} onClick={() => cancelOrder(order.id)} className="min-h-9 px-3 text-[11px]">Cancel order</Button>}
                {order.payment_status !== 'paid' && order.status !== 'cancelled' && order.status !== 'rejected' && <Button type="button" onClick={() => payForOrder(order)} className="min-h-9 px-3 text-[11px]">Pay now</Button>}
                {order.status === 'completed' && !order.review && <Button type="button" variant="secondary" onClick={() => setReviewOrder(order)} className="min-h-9 px-3 text-[11px]"><Star aria-hidden="true" className="size-3.5" /> Leave review</Button>}
              </div>
            </article>
          ))}</div>
            : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><ShoppingBag aria-hidden="true" className="mx-auto size-8 text-slate-300" /><p className="mt-3 text-sm font-bold text-navy">No food orders yet</p><p className="mt-1 text-xs text-slate-500">Your orders from campus vendors will appear here.</p><Button type="button" variant="secondary" onClick={() => setTab('vendors')} className="mt-4">Browse vendors</Button></div>
      )}

      {selectedVendor && (
        <div className="fixed inset-0 z-50 flex justify-end bg-navy/45 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedVendor(null) }}>
          <section aria-label={`${selectedVendor.business_name ?? 'Vendor'} menu and cart`} className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5">
              <button type="button" onClick={() => setSelectedVendor(null)} className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft aria-hidden="true" className="size-4" /> Vendors</button>
              <div className="text-center"><h2 className="text-sm font-bold text-navy">{selectedVendor.business_name ?? 'Vendor menu'}</h2><p className="mt-0.5 text-[10px] text-slate-500">{selectedVendor.location ?? selectedVendor.campus_location}</p></div>
              <button type="button" aria-label="Close vendor menu" onClick={() => setSelectedVendor(null)} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"><X aria-hidden="true" className="size-5" /></button>
            </header>
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
              {action === 'menu' && <div className="h-20 animate-pulse rounded-xl bg-slate-100" />}
              {!menuGroups.length && action !== 'menu' && <p className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">This vendor has no available menu items right now.</p>}
              {menuGroups.map((group) => (
                <section key={group.id ?? group.category?.id ?? group.category?.name ?? group.name}>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{group.category?.name ?? group.name ?? 'Menu'}</h3>
                  <div className="space-y-2">
                    {(group.items ?? group.food_items ?? []).map((item) => {
                      const line = cart.items.find((entry) => String(entry.food_item_id) === String(item.id))
                      return <article key={item.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                        {item.image_url || item.image_path ? <img src={item.image_url ?? item.image_path} alt="" className="size-14 rounded-lg object-cover" /> : <span className="grid size-14 place-items-center rounded-lg bg-orange-50 text-orange-700"><ChefHat aria-hidden="true" className="size-5" /></span>}
                        <div className="min-w-0 flex-1"><h4 className="truncate text-xs font-bold text-navy">{item.name}</h4><p className="mt-1 line-clamp-2 text-[10px] text-slate-500">{item.description}</p><p className="mt-1 text-xs font-extrabold text-emerald">{money(item.price)}</p></div>
                        {line ? <div className="flex items-center gap-2"><button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)} className="grid size-8 place-items-center rounded-lg bg-slate-100"><Minus aria-hidden="true" className="size-3.5" /></button><span className="w-4 text-center text-xs font-bold">{line.quantity}</span><button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)} className="grid size-8 place-items-center rounded-lg bg-emerald/10 text-emerald"><Plus aria-hidden="true" className="size-3.5" /></button></div> : <button type="button" disabled={!selectedVendor.is_open || item.is_available === false} onClick={() => addToCart(selectedVendor, item)} className="grid size-9 place-items-center rounded-lg bg-emerald text-white disabled:bg-slate-200"><Plus aria-hidden="true" className="size-4" /></button>}
                      </article>
                    })}
                  </div>
                </section>
              ))}
            </div>
            <form onSubmit={placeOrder} className="border-t border-slate-200 bg-white p-4 sm:p-5">
              {cart.items.length > 0 ? (
                <>
                  {notice && <p role="status" className="mb-3 text-[11px] text-amber-800">{notice}</p>}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="space-y-1 text-[10px] font-bold text-slate-500"><span>Fulfilment</span><select value={fulfillment} onChange={(event) => setFulfillment(event.target.value)} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy"><option value="pickup">Pickup</option><option value="delivery" disabled={!selectedVendor.supports_delivery}>Delivery</option></select></label>
                    <label className="space-y-1 text-[10px] font-bold text-slate-500"><span>Payment</span><select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="min-h-10 w-full rounded-lg border border-slate-200 px-2 text-xs text-navy"><option value="mobile_money">Mobile money</option><option value="cash">Cash</option></select></label>
                  </div>
                  {fulfillment === 'delivery' && <label className="mt-3 block space-y-1 text-[10px] font-bold text-slate-500"><span>Hostel / room location</span><input value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} required className="min-h-10 w-full rounded-lg border border-slate-200 px-3 text-xs text-navy" placeholder="e.g. Block A, Room 12" /></label>}
                  <div className="mt-4 flex items-center justify-between gap-3"><span className="text-xs font-semibold text-slate-500">Estimated total <strong className="ml-1 text-base text-navy">{money(cartTotal)}</strong></span><Button type="submit" loading={action === 'order'}><ShoppingBag aria-hidden="true" className="size-4" /> Place order</Button></div>
                </>
              ) : <p className="text-center text-xs text-slate-500">Add items from this vendor to start your order.</p>}
            </form>
          </section>
        </div>
      )}

      {reviewOrder && <ReviewModal reviewableType="FoodOrder" reviewableId={reviewOrder.id} onClose={() => setReviewOrder(null)} onSubmitted={loadOrders} />}
    </div>
  )
}
