import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './app/providers/AuthProvider'
import { AppRouter } from './app/routes/AppRouter'
import { PaymentCheckoutProvider } from './modules/payments/PaymentCheckoutProvider'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PaymentCheckoutProvider>
          <AppRouter />
        </PaymentCheckoutProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
