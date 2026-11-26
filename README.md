# SheRoute – A Safety-Aware Route Finder for Women

SheRoute is a full-stack web application built with **React.js, Tailwind CSS, Leaflet.js (OpenStreetMap), Node.js, Express.js, and MySQL** to help women compare route alternatives with safety context, manage trusted contacts, prepare emergency SOS alerts, and share live location coordinates opt-in.

> **Important Safety Notice:** Safety indicators can support informed travel decisions, but they cannot guarantee a completely safe route. Sample safety context and simulated SOS alerts in this release are clearly labeled.

---

## Project Structure

```text
SheRoute/
├── frontend/
│   ├── src/
│   │   ├── assets/         # SheRoute SVG logo & branding
│   │   ├── components/     # LeafletMapView, ProtectedRoute, SosConfirmationModal
│   │   ├── hooks/          # useGeolocation hook
│   │   ├── layouts/        # PublicNavbar, DashboardLayout
│   │   ├── pages/          # Landing, Login, Register, Dashboard, RouteFinder, Comparison, SOS, Contacts, LiveLocation
│   │   ├── services/       # Axios API client & AuthContext
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── backend/
│   ├── config/             # db.js & initDb.js
│   ├── controllers/        # auth, user, contact, route, emergency, location controllers
│   ├── middleware/         # JWT authMiddleware & errorHandler
│   ├── models/             # Parameterized MySQL queries
│   ├── routes/             # Express REST routers
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql          # sheroute_db schema + sample route safety data
└── README.md
```

---

## Prerequisites

- **Node.js** 18+ (tested with Node 24)
- **MySQL Server** 8.0+

---

## Setup & Run Instructions

### 1. Configure Backend & MySQL Database

```bash
cd SheRoute/backend
npm install
```

Copy `.env.example` to `.env` (or edit `backend/.env`) with your MySQL username/password and a secure `JWT_SECRET`:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=sheroute_db
JWT_SECRET=replace_with_a_strong_random_secret
CLIENT_URL=http://localhost:5173
```

Initialize the `sheroute_db` schema and sample route safety records:

```bash
npm run init-db
```

Start the Express API server:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 2. Configure & Run Frontend

```bash
cd SheRoute/frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## REST API Endpoints

- `GET /api/health` — Server & MySQL connection check
- `POST /api/auth/register` — Register a new user (bcrypt + JWT)
- `POST /api/auth/login` — Authenticate user & return JWT
- `GET /api/users/profile` — Protected user profile & dashboard counts
- `GET /api/contacts` / `POST /api/contacts` / `PUT /api/contacts/:id` / `DELETE /api/contacts/:id` — Trusted contacts CRUD
- `POST /api/routes/search` — Retrieve route alternatives (OSRM live geometry when reachable + clearly labeled sample fallback)
- `POST /api/routes/select` — Save selected route to `journeys` table
- `GET /api/routes/history` — Recent journeys for logged-in user
- `POST /api/routes/compare` — Compare route safety indicators & indicative weighted scores
- `POST /api/emergency/activate` — Log simulated SOS alert & prepare alert draft (confirmation required)
- `GET /api/location/status` / `POST /api/location/start` / `POST /api/location/update` / `POST /api/location/stop` — Opt-in live location sharing

---

## External API Keys (Optional)

- By default, SheRoute uses **OpenStreetMap** tiles and **OSRM** public routing with automatic sample route geometry fallback when offline.
- To connect a commercial routing provider (such as OpenRouteService), place `OPENROUTESERVICE_API_KEY` inside `backend/.env` only—never in frontend source code.
