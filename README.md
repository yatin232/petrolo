# PETROLO — Fuel Delivery Prototype

A modern, quick-commerce-style fuel delivery concept app. **This is a prototype/demo** — all
prices, availability, and delivery partners are mock data, clearly labeled as such in the UI.

## Tech stack
- React 18 + Vite
- Tailwind CSS
- React Router v6
- Lucide React icons
- No backend — orders/auth persist to `localStorage`

## Install & run

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
├── components/    Reusable UI: Navbar, Footer, FuelCard, QuantitySelector,
│                  OrderSummary, OrderCard, StatusTimeline, DeliveryPartnerCard,
│                  Modal, Toast, Button, FuelGauge (signature gauge illustration), etc.
├── context/       ToastContext, AuthContext (mock login), OrderContext (orders + tracking)
├── data/          Mock fuel prices, testimonials, FAQ, delivery partners, admin seed data
├── hooks/         useLocalStorage
├── layouts/       MainLayout (site chrome), AdminLayout (dashboard sidebar)
├── pages/         Home, Order, OrderConfirmation, Tracking, Login, Orders, Profile
│   └── admin/     Dashboard, AdminOrders, AdminPartners, AdminCustomers
├── utils/         Pricing calculations, order ID generation, date formatting
├── App.jsx        Route definitions
└── main.jsx       App entry, wraps providers
```

## Routes

| Path | Page |
|---|---|
| `/` | Home |
| `/order` | Place an order |
| `/confirmation/:orderId` | Order confirmation |
| `/tracking/:orderId` | Live tracking (status auto-advances every ~6s for demo) |
| `/login` | Mock phone/email + OTP login (demo OTP is always `1234`) |
| `/orders` | Order history |
| `/profile` | Profile, addresses, payment methods (requires login) |
| `/admin` | Admin dashboard overview |
| `/admin/orders`, `/admin/partners`, `/admin/customers` | Admin sub-pages |

## Notes
- Demo prices: Petrol ₹100/L, Diesel ₹90/L, delivery fee ₹20 flat — all labeled "DEMO" in the UI.
- Orders and login state persist in `localStorage` under the `petrolo_orders` and `petrolo_user` keys.
- The admin dashboard uses independent seed data (`src/data/adminMock.js`) so it always has
  something to display, separate from your own locally-placed orders.
