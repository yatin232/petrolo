// Seed data for the admin dashboard demo — independent of the customer-facing
// order flow, so the dashboard always has something meaningful to show.
export const ADMIN_STATS = {
  totalOrders: 1284,
  revenue: 412650,
  activeDeliveries: 18,
  customers: 962,
  deliveryPartners: 34,
}

export const WEEKLY_ORDERS = [
  { day: 'Mon', orders: 142 },
  { day: 'Tue', orders: 168 },
  { day: 'Wed', orders: 155 },
  { day: 'Thu', orders: 190 },
  { day: 'Fri', orders: 210 },
  { day: 'Sat', orders: 248 },
  { day: 'Sun', orders: 171 },
]

export const RECENT_ORDERS = [
  { id: 'PTR-88213', customer: 'Rohit Sharma', fuel: 'Petrol', litres: 15, amount: 1520, status: 'Delivered' },
  { id: 'PTR-88214', customer: 'Neha Gupta', fuel: 'Diesel', litres: 25, amount: 2270, status: 'Out for delivery' },
  { id: 'PTR-88215', customer: 'Karan Malhotra', fuel: 'Petrol', litres: 10, amount: 1020, status: 'Preparing' },
  { id: 'PTR-88216', customer: 'Sana Iqbal', fuel: 'Diesel', litres: 40, amount: 3620, status: 'Partner assigned' },
  { id: 'PTR-88217', customer: 'Vikram Rao', fuel: 'Petrol', litres: 20, amount: 2020, status: 'Delivered' },
  { id: 'PTR-88218', customer: 'Ayesha Khan', fuel: 'Petrol', litres: 8, amount: 820, status: 'Order confirmed' },
]

export const CUSTOMERS = [
  { id: 'CUS-001', name: 'Rohit Sharma', location: 'Noida', orders: 12, spend: 12480 },
  { id: 'CUS-002', name: 'Neha Gupta', location: 'Gurugram', orders: 7, spend: 7350 },
  { id: 'CUS-003', name: 'Karan Malhotra', location: 'Delhi', orders: 21, spend: 21440 },
  { id: 'CUS-004', name: 'Sana Iqbal', location: 'Pune', orders: 4, spend: 5120 },
  { id: 'CUS-005', name: 'Vikram Rao', location: 'Bengaluru', orders: 15, spend: 16200 },
  { id: 'CUS-006', name: 'Ayesha Khan', location: 'Mumbai', orders: 3, spend: 2960 },
]

export const ADMIN_PARTNERS = [
  { id: 'dp-101', name: 'Ramesh Kumar', vehicle: 'UP16 AB 4521', deliveries: 1240, rating: 4.8, status: 'On duty' },
  { id: 'dp-102', name: 'Suresh Yadav', vehicle: 'DL04 CJ 8890', deliveries: 2110, rating: 4.9, status: 'On duty' },
  { id: 'dp-103', name: 'Anita Sharma', vehicle: 'HR26 DK 3301', deliveries: 860, rating: 4.7, status: 'Off duty' },
  { id: 'dp-104', name: 'Manoj Tiwari', vehicle: 'MH12 XY 7712', deliveries: 540, rating: 4.6, status: 'On duty' },
]
