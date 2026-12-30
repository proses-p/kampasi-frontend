import { useCallback, useState } from 'react'
import { PaymentCheckoutModal } from './components/PaymentCheckoutModal'
import { PaymentCheckoutContext } from './PaymentCheckoutContext'
import { useAuth } from '../../hooks/useAuth'

export function PaymentCheckoutProvider({ children }) {
  const { refreshUser } = useAuth()
  const [checkout, setCheckout] = useState(null)

  const openCheckout = useCallback((options) => {
    setCheckout({ ...options, key: `${Date.now()}-${Math.random()}` })
  }, [])
  const closeCheckout = useCallback(() => setCheckout(null), [])

  return (
    <PaymentCheckoutContext.Provider value={{ openCheckout }}>
      {children}
      {checkout && (
        <PaymentCheckoutModal
          key={checkout.key}
          {...checkout}
          onClose={closeCheckout}
          onCompleted={async (payment) => {
            await refreshUser()
            return checkout.onCompleted?.(payment)
          }}
        />
      )}
    </PaymentCheckoutContext.Provider>
  )
}
