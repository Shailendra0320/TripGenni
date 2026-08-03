# TripGenni Frontend

React + Vite client for TripGenni.

App folder: `tripgenni/`

## Tech stack

- React 19
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- React Hook Form + Zod
- Leaflet maps
- react-hot-toast

## Setup

```bash
cd tripgenni
npm install
npm run dev
```

App runs at [http://localhost:5173](http://localhost:5173).

## Environment

Create / edit `tripgenni/.env`:

```env
VITE_AUTH_SERVICE_URL=http://localhost:8085
VITE_USER_SERVICE_URL=http://localhost:8082
VITE_TRIP_SERVICE_URL=http://localhost:8083
VITE_NOTIFICATION_SERVICE_URL=http://localhost:8084
VITE_AI_SERVICE_URL=http://localhost:8089
```

Copy from `.env.example` if present.

The frontend talks to microservices **directly** (not via API Gateway `9090`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |

## Main routes

| Path | Auth required | Page |
|------|---------------|------|
| `/` | No | Home |
| `/login` | No | Login |
| `/register` | No | Register |
| `/dashboard` | Yes | Dashboard |
| `/trips` | Yes | Trip list |
| `/trips/new` | Yes | Create trip |
| `/trips/:id` | Yes | Trip detail + AI planner |
| `/profile` | Yes | Profile & preferences |

## Services layer

| File | Backend |
|------|---------|
| `src/services/auth.service.js` | Auth APIs + localStorage tokens |
| `src/services/user.service.js` | Profile / preferences / destinations |
| `src/services/trip.service.js` | Trips / itinerary / expenses |
| `src/services/notification.service.js` | Email notifications |
| `src/services/ai.service.js` | AI itinerary + health check |
| `src/services/api.config.js` | Axios clients + JWT refresh interceptor |

## Auth flow

1. Login stores `accessToken`, `refreshToken`, `userId`, `userEmail` in `localStorage`
2. Axios attaches `Authorization: Bearer <token>`
3. On `401`, interceptor calls `POST /api/auth/refresh`
4. Failed refresh clears storage and redirects to `/login`
5. `PrivateRoute` guards protected pages

## Backend dependency

Start backend services before using the UI. See root and backend READMEs for ports and startup order.

AI features need `ai-service` on **8089** and Ollama running locally.
