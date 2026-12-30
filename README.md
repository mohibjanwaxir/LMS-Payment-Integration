# LMS Payment Integration (PayPal + Access Control)

A complete full-stack project implementing PayPal Checkout for premium LMS courses using **React (Vite)** and **Node.js / Express / MongoDB**.

## Features
- **Secure PayPal Integration**: Server-side order creation & capture using PayPal REST API v2. Never trusts frontend prices.
- **Course Access Control**: Protected backend API route (`/api/courses/:id/content`) that verifies course purchase before returning premium video content.
- **Optional Stripe Placeholder**: Ready-to-extend `/api/payments/stripe-checkout` structure for dual-gateway flexibility.
- **Auth & Seeding**: JWT authentication and a `seed.js` script to populate sample courses and a demo user.

## Project Structure
- `backend/`: Express API, Mongoose models, PayPal helper, JWT auth middleware, and routes.
- `frontend/`: React + Vite app with `@paypal/react-paypal-js` checkout modal and course player.

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Add your MONGO_URI, JWT_SECRET, PAYPAL_CLIENT_ID, and PAYPAL_CLIENT_SECRET
npm run seed   # Optional: seeds sample courses & demo user
npm run dev    # Runs on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Add your VITE_PAYPAL_CLIENT_ID
npm run dev    # Runs on http://localhost:5173
```

### Demo User (after running `npm run seed`)
- **Email**: `student@lms.com`
- **Password**: `password123`
