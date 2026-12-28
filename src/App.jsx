import { Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import MainLayout from './layouts/MainLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import AdminProtectedRoute from './components/AdminProtectedRoute.jsx'
import PartnerProtectedRoute from './components/PartnerProtectedRoute.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import { ErrorBoundary } from './components/ErrorBoundary.jsx'

import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'

const Order = lazy(() => import('./pages/Order.jsx'))
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'))
const Tracking = lazy(() => import('./pages/Tracking.jsx'))
const Orders = lazy(() => import('./pages/Orders.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const AccessPage = lazy(() => import('./pages/AccessPage.jsx'))
const PartnerDashboard = lazy(() => import('./pages/partner/PartnerDashboard.jsx'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'))
const AdminPartners = lazy(() => import('./pages/admin/AdminPartners.jsx'))
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers.jsx'))

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/order" element={<Order />} />
            <Route path="/confirmation/:orderId" element={<OrderConfirmation />} />
            <Route path="/tracking/:orderId" element={<Tracking />} />
            <Route path="/tracking" element={<Tracking />} />
            <Route path="/login" element={<Login />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/access" element={<AccessPage />} />
          </Route>

          <Route path="/admin" element={<AdminProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="partners" element={<AdminPartners />} />
              <Route path="customers" element={<AdminCustomers />} />
            </Route>
          </Route>

          <Route path="/partner" element={<PartnerProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route index element={<PartnerDashboard />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
