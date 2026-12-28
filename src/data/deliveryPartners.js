export const DELIVERY_PARTNERS = [
  {
    id: 'dp-101',
    name: 'Ramesh Kumar',
    vehicle: 'Fuel Tanker · UP16 AB 4521',
    rating: 4.8,
    trips: 1240,
    phone: '+91 98XXX XX210',
  },
  {
    id: 'dp-102',
    name: 'Suresh Yadav',
    vehicle: 'Fuel Tanker · DL04 CJ 8890',
    rating: 4.9,
    trips: 2110,
    phone: '+91 98XXX XX774',
  },
  {
    id: 'dp-103',
    name: 'Anita Sharma',
    vehicle: 'Fuel Tanker · HR26 DK 3301',
    rating: 4.7,
    trips: 860,
    phone: '+91 98XXX XX125',
  },
]

export const getRandomPartner = () =>
  DELIVERY_PARTNERS[Math.floor(Math.random() * DELIVERY_PARTNERS.length)]
