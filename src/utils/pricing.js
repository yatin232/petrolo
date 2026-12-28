import { DELIVERY_FEE, getFuelById } from '../data/products.js'

export function calculateOrderTotal(fuelId, litres) {
  const fuel = getFuelById(fuelId)
  if (!fuel || !litres) {
    return { fuelCost: 0, deliveryFee: DELIVERY_FEE, total: DELIVERY_FEE }
  }
  const fuelCost = Math.round(fuel.pricePerLitre * litres)
  const total = fuelCost + DELIVERY_FEE
  return { fuelCost, deliveryFee: DELIVERY_FEE, total }
}

export function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`
}
