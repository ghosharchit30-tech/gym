# Gym Management + E-commerce Platform

Full-stack application with switchable Gym and Shop modes, JWT auth, role-based admin panel, membership subscriptions, cart/checkout, inventory updates, and analytics.

## Tech Stack

- Frontend: React + TypeScript + Tailwind + React Router
- Backend: Node.js + Express + MongoDB + Mongoose + JWT

## Project Structure

- `frontend/` React client
- `backend/` Express API
- `docs/api.md` REST API documentation

## Quick Start

1. Install dependencies
   - `cd backend && npm install`
   - `cd frontend && npm install`
2. Configure env files
   - `backend/.env` from `backend/.env.example`
   - `frontend/.env` from `frontend/.env.example` (optional)
3. Seed sample data
   - `cd backend && npm run seed`
4. Run apps
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

## Demo Accounts

- Admin: `admin@gymshop.com` / `admin123`
- User: `john@gymshop.com` / `user123`

## Troubleshooting

- **Login/register returns 500 or “secret” errors** — In `backend/.env`, `JWT_SECRET` must be set and **must not be commented out**. If empty, the API falls back to a dev secret and logs a warning; for production always set a strong value.
- **`MONGO_URI` must point at a database** — Use e.g. `mongodb://127.0.0.1:27017/gymshop`. If you only set the host/port, the backend appends `/gymshop` automatically.
- **Seed errors** — Start MongoDB first, then run `npm run seed` from `backend/`. Seed runs `mongoose.disconnect()` when finished.
- **Admin login redirects to `/dashboard` and looks broken** — After login, admins are sent to `/admin`, normal users to `/dashboard`. Ensure the backend is running on port 5000 so the Vite proxy can reach `/api`.
