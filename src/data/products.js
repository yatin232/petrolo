// DEMO pricing — not real-world fuel prices. Used for prototype calculations only.
export const FUEL_TYPES = [
  {
    id: 'petrol',
    name: 'Petrol',
    description: 'Standard unleaded, for cars & two-wheelers',
    pricePerLitre: 100,
    color: '#FF8A1E',
    minLitres: 5,
    maxLitres: 50,
  },
  {
    id: 'diesel',
    name: 'Diesel',
    description: 'For diesel engines & generators',
    pricePerLitre: 90,
    color: '#3A4150',
    minLitres: 5,
    maxLitres: 100,
  },
]

export const DELIVERY_FEE = 20 // ₹ flat, DEMO

export const getFuelById = (id) => FUEL_TYPES.find((f) => f.id === id)
