import { useContext } from 'react'
import { PaymentCheckoutContext } from './PaymentCheckoutContext'

export function usePaymentCheckout() {
  const context = useContext(PaymentCheckoutContext)
  if (!context) throw new Error('usePaymentCheckout must be used within PaymentCheckoutProvider.')
  return context
}
