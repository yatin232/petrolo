# PETROLO Backend

Node.js + Express + MongoDB backend for the existing PETROLO React/Vite frontend.

## Requirements

- Node.js 18+
- MongoDB Atlas account

## Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
DELIVERY_FEE=20
```

## Seed demo data

```bash
npm run seed
```

Demo accounts:

- Admin: `admin@petrolo.com` / `Admin@123`
- Customer: `customer@petrolo.com` / `Customer@123`
- Partner: `partner@petrolo.com` / `Partner@123`

## Run

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

API:

`http://localhost:5000`

Health check:

`GET http://localhost:5000/api/health`

## Main API

### Auth

- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

### Fuel

- GET `/api/fuels`
- GET `/api/fuels/:id`
- POST `/api/fuels` (admin)
- PUT `/api/fuels/:id` (admin)
- DELETE `/api/fuels/:id` (admin)

### Orders

- POST `/api/orders` (customer)
- GET `/api/orders` (authenticated)
- GET `/api/orders/:id`
- GET `/api/orders/:id/tracking`
- PATCH `/api/orders/:id/cancel`
- PATCH `/api/orders/:id/status` (admin/assigned partner)

### Addresses

- GET `/api/addresses`
- POST `/api/addresses`
- PUT `/api/addresses/:id`
- DELETE `/api/addresses/:id`

### Partners

- GET `/api/partners` (admin)
- GET `/api/partners/me` (partner)
- PATCH `/api/partners/availability` (partner)
- PATCH `/api/partners/location` (partner)
- GET `/api/partners/orders` (partner)

### Payments

- POST `/api/payments`
- GET `/api/payments/:orderId`

### Admin

- GET `/api/admin/dashboard`
- GET `/api/admin/orders`
- GET `/api/admin/customers`
- GET `/api/admin/partners`
- PATCH `/api/admin/orders/:id/assign`
- PATCH `/api/admin/orders/:id/status`

## Order creation example

Send a Bearer token:

```http
Authorization: Bearer YOUR_JWT
```

Request:

```json
{
  "fuelId": "MONGODB_FUEL_ID",
  "quantity": 5,
  "addressId": "MONGODB_ADDRESS_ID",
  "paymentMethod": "cash_on_delivery"
}
```

The backend calculates fuel price, delivery fee, and total. Do not send a trusted total from the frontend.

## Frontend integration

The existing PETROLO frontend should call this API at:

`http://localhost:5000/api`

Use the returned JWT as a Bearer token and gradually replace the current localStorage/mock order/auth logic.
