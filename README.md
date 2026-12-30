# CinePulse — Cinema Ticket Booking System

Full-stack Web Technology semester project built with **React + Vite**, **Node.js + Express.js**, and **MongoDB (Mongoose)** with automatic **Local JSON Store fallback** when no database is installed locally.

## Features (Full CRUD)
1. **Movies (Create, Read, Update, Delete)**
   - Browse Now Showing movies, filter by genre, and search by title/language.
   - Admin Panel to add new movies, edit existing movie details/showtimes/prices, and delete movies.
2. **Bookings & Seat Selection (Create, Read, Update, Delete)**
   - Interactive cinema seat map (Rows `A–F`, Seats `1–8`) per movie and showtime.
   - Prevents double-booking of already confirmed seats (`409 Conflict`).
   - Generates unique E-Ticket confirmation code (`CP-XXXX`).
   - Edit customer details or booking status (`confirmed` / `cancelled`), or delete bookings to release seats.

## Setup & Run

### 1. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Database Configuration (MongoDB or Instant Local Fallback)
- **Zero-install demo mode (Default):** `server/.env` has `MONGO_URI=` empty, so the backend automatically stores data in `server/data/store.json`.
- **Live MongoDB Atlas mode (Recommended for cloud DB):**
  1. Create a free cluster at MongoDB Atlas and copy your connection string.
  2. Paste it into `server/.env` as `MONGO_URI=mongodb+srv://...`
  3. Restart the server — Mongoose will automatically connect and seed initial movies.

### 3. Start Backend & Frontend
Terminal 1 (Backend on `http://localhost:5000`):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend on `http://localhost:5173`):
```bash
cd client
npm run dev
```

## REST API Endpoints
- `GET /api/health` — Server and active database status
- `GET /api/movies` — List movies
- `POST /api/movies` — Create movie
- `PUT /api/movies/:id` — Update movie
- `DELETE /api/movies/:id` — Delete movie
- `GET /api/bookings` — List bookings
- `GET /api/bookings/occupied?movieId=...&showtime=...` — Get booked seats
- `POST /api/bookings` — Create booking
- `PUT /api/bookings/:id` — Update booking
- `DELETE /api/bookings/:id` — Delete booking
