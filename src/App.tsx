import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Signup from './pages/Signup'
import PhoneVerification from './pages/PhoneVerification'
import MembershipSelection from './pages/MembershipSelection'
import MembershipActivation from './pages/MembershipActivation'
import Checkout from './pages/Checkout'
import OrderTracking from './pages/OrderTracking'
import AddAddress from './pages/AddAddress'
import Referral from './pages/Referral'
import Notifications from './pages/Notifications'
import Success from './pages/Success'
import DropEnded from './pages/DropEnded'
import ProductDetail from './pages/ProductDetail'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Pre-signin marketing home */}
        <Route path="/" element={<Landing />} />
        {/* Post-login member dashboard */}
        <Route path="/app" element={<Dashboard />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-phone" element={<PhoneVerification />} />
        <Route path="/membership" element={<MembershipSelection />} />
        <Route path="/membership/activate" element={<MembershipActivation />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders/:orderId" element={<OrderTracking />} />
        <Route path="/address/add" element={<AddAddress />} />
        <Route path="/referral" element={<Referral />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/success" element={<Success />} />
        <Route path="/drop-ended" element={<DropEnded />} />
        <Route path="/product/:id" element={<ProductDetail />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
