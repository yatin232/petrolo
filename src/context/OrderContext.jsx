import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  createOrder as apiCreateOrder,
  getOrders as apiGetOrders,
  getOrder as apiGetOrder,
  getTracking as apiGetTracking,
  cancelOrder as apiCancelOrder,
  getFuels as apiGetFuels,
} from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const OrderContext = createContext(null)

export const ORDER_STATUSES = [
  'Order confirmed',
  'Preparing',
  'Partner assigned',
  'Out for delivery',
  'Delivered',
]

const STATUS_LABELS = {
  pending: 'Order confirmed',
  confirmed: 'Preparing',
  assigned: 'Partner assigned',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const STATUS_INDEX = {
  pending: 0,
  confirmed: 1,
  assigned: 2,
  out_for_delivery: 3,
  delivered: 4,
  cancelled: 5,
}

function normalizeOrder(order) {
  const fuel = order.fuel || {}
  const delivery = order.deliveryAddress || {}
  const trackingStatus = order.status || 'pending'

  return {
    _id: order._id,
    id: order.orderId || order._id,
    orderId: order.orderId || order._id,
    fuelId: fuel._id || order.fuelId || fuel.id || '',
    fuelName: fuel.name || order.fuelType || 'Fuel',
    litres: Number(order.quantity ?? order.litres ?? 0),
    address: delivery.fullAddress || order.address || '',
    phone: order.phone || '',
    status: STATUS_LABELS[trackingStatus] || 'Order confirmed',
    statusKey: trackingStatus,
    statusIndex: STATUS_INDEX[trackingStatus] ?? 0,
    fuelCost: Number(order.fuelAmount ?? order.fuelCost ?? 0),
    deliveryFee: Number(order.deliveryFee ?? 0),
    total: Number(order.totalAmount ?? order.total ?? 0),
    eta: order.estimatedDeliveryTime || order.eta || '',
    paymentMethod: order.paymentMethod || 'cash_on_delivery',
    paymentStatus: order.paymentStatus || 'pending',
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || order.createdAt || new Date().toISOString(),
    deliveryPartner: order.deliveryPartner || null,
    partner: order.deliveryPartner?.user || order.deliveryPartner || null,
  }
}

export function OrderProvider({ children }) {
  const { isAuthenticated, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [fuels, setFuels] = useState([])
  const [loading, setLoading] = useState(false)

  const refreshOrders = async () => {
    if (!isAuthenticated) {
      setOrders([])
      return
    }

    setLoading(true)
    try {
      const response = await apiGetOrders()
      const list = response?.data || response || []
      setOrders((list || []).map(normalizeOrder))
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      if (error?.status === 401) {
        logout(false)
      }
    } finally {
      setLoading(false)
    }
  }

  const refreshFuels = async () => {
    try {
      const response = await apiGetFuels()
      setFuels(response.data || [])
    } catch (error) {
      console.error('Failed to fetch fuels:', error)
    }
  }

  useEffect(() => {
    refreshOrders()
    refreshFuels()
  }, [isAuthenticated])

  const createOrder = async ({ fuelId, quantity, addressId, paymentMethod = 'cash_on_delivery' }) => {
    const payload = {
      fuelId,
      quantity,
      addressId,
      paymentMethod,
    }

    try {
      const response = await apiCreateOrder(payload)
      const backendOrder = response?.data || response
      const order = normalizeOrder(backendOrder)
      setOrders((prev) => [order, ...prev])
      return order
    } catch (error) {
      console.error('Order create failed:', error)
      if (error?.status === 401) {
        logout(false)
      }
      throw error
    }
  }

  const getOrder = (id) => {
    if (!id) return undefined
    return orders.find((o) => o.id === id || o._id === id || o.orderId === id)
  }

  const fetchOrder = async (id) => {
    try {
      const response = await apiGetOrder(id)
      const backendOrder = response?.data || response
      const order = normalizeOrder(backendOrder)
      setOrders((prev) => {
        const filtered = prev.filter((o) => o._id !== order._id)
        return [order, ...filtered]
      })
      return order
    } catch (error) {
      console.error('Failed to fetch order:', error)
      if (error?.status === 401) {
        logout(false)
      }
      throw error
    }
  }

  const getOrderTracking = async (id) => {
    try {
      const response = await apiGetTracking(id)
      return response?.data || response
    } catch (error) {
      console.error('Failed to fetch tracking:', error)
      if (error?.status === 401) {
        logout(false)
      }
      throw error
    }
  }

  const cancelOrderById = async (id) => {
    try {
      const response = await apiCancelOrder(id)
      const backendOrder = response?.data || response
      const order = normalizeOrder(backendOrder)
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)))
      return order
    } catch (error) {
      console.error('Failed to cancel order:', error)
      if (error?.status === 401) {
        logout(false)
      }
      throw error
    }
  }

  const currentOrder = useMemo(() => {
    return orders.find((o) => o.statusKey !== 'delivered' && o.statusKey !== 'cancelled') || null
  }, [orders])

  return (
    <OrderContext.Provider
      value={{
        orders,
        fuels,
        loading,
        createOrder,
        getOrder,
        fetchOrder,
        getOrderTracking,
        cancelOrder: cancelOrderById,
        refreshOrders,
        currentOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrders must be used within OrderProvider')
  return ctx
}
