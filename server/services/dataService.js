const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking');
const seedMovies = require('../data/seedMovies');
const { isMongoConnected } = require('../config/db');

const STORE_PATH = path.join(__dirname, '..', 'data', 'store.json');

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function generateBookingCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const prefix = letters[Math.floor(Math.random() * letters.length)] +
    letters[Math.floor(Math.random() * letters.length)];
  return `CP-${prefix}${num}`;
}

function readLocalStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const now = new Date().toISOString();
    const movies = seedMovies.map((m) => ({
      ...m,
      _id: generateId(),
      createdAt: now,
      updatedAt: now
    }));
    const initialBookings = movies[0]
      ? [
          {
            _id: generateId(),
            bookingCode: 'CP-AB1024',
            movieId: movies[0]._id,
            movieTitle: movies[0].title,
            hall: movies[0].hall,
            showtime: movies[0].showtimes[1] || movies[0].showtimes[0],
            seats: ['C4', 'C5'],
            totalPrice: movies[0].price * 2,
            customerName: 'Ayan Malik',
            customerEmail: 'ayan@example.com',
            customerPhone: '0300-1234567',
            status: 'confirmed',
            createdAt: now,
            updatedAt: now
          }
        ]
      : [];

    const initial = { movies, bookings: initialBookings };
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function writeLocalStore(data) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

async function ensureSeedData() {
  if (isMongoConnected()) {
    const count = await Movie.countDocuments();
    if (count === 0) {
      const inserted = await Movie.insertMany(seedMovies);
      if (inserted.length > 0) {
        await Booking.create({
          bookingCode: 'CP-AB1024',
          movieId: inserted[0]._id,
          movieTitle: inserted[0].title,
          hall: inserted[0].hall,
          showtime: inserted[0].showtimes[1] || inserted[0].showtimes[0],
          seats: ['C4', 'C5'],
          totalPrice: inserted[0].price * 2,
          customerName: 'Ayan Malik',
          customerEmail: 'ayan@example.com',
          customerPhone: '0300-1234567',
          status: 'confirmed'
        });
      }
      console.log('🌱 Seeded initial movies and sample booking in MongoDB.');
    }
  } else {
    readLocalStore();
  }
}

function filterMoviesList(movies, { search, genre }) {
  return movies.filter((m) => {
    const matchesGenre = !genre || genre === 'All' || m.genre.toLowerCase() === genre.toLowerCase();
    const q = (search || '').trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      m.language.toLowerCase().includes(q);
    return matchesGenre && matchesSearch;
  });
}

async function getMovies(filters = {}) {
  if (isMongoConnected()) {
    const query = {};
    if (filters.genre && filters.genre !== 'All') {
      query.genre = new RegExp(`^${filters.genre}$`, 'i');
    }
    if (filters.search && filters.search.trim()) {
      const rx = new RegExp(filters.search.trim(), 'i');
      query.$or = [{ title: rx }, { genre: rx }, { language: rx }];
    }
    return Movie.find(query).sort({ featured: -1, createdAt: -1 }).lean();
  }

  const store = readLocalStore();
  const filtered = filterMoviesList(store.movies, filters);
  return filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
}

async function getMovieById(id) {
  if (isMongoConnected()) {
    return Movie.findById(id).lean();
  }
  const store = readLocalStore();
  return store.movies.find((m) => m._id === id) || null;
}

async function createMovie(payload) {
  const movieData = {
    title: payload.title.trim(),
    genre: payload.genre.trim(),
    duration: payload.duration.trim(),
    rating: Number(payload.rating) || 8.0,
    language: (payload.language || 'English').trim(),
    posterUrl: (payload.posterUrl || '/posters/default.svg').trim() || '/posters/default.svg',
    price: Number(payload.price),
    hall: (payload.hall || 'Hall 1').trim(),
    showtimes: Array.isArray(payload.showtimes) && payload.showtimes.length > 0
      ? payload.showtimes.map((s) => s.trim()).filter(Boolean)
      : ['02:30 PM', '06:00 PM', '09:30 PM'],
    description: (payload.description || '').trim(),
    featured: Boolean(payload.featured)
  };

  if (isMongoConnected()) {
    const created = await Movie.create(movieData);
    return created.toObject();
  }

  const store = readLocalStore();
  const now = new Date().toISOString();
  const newMovie = { _id: generateId(), ...movieData, createdAt: now, updatedAt: now };
  store.movies.unshift(newMovie);
  writeLocalStore(store);
  return newMovie;
}

async function updateMovie(id, payload) {
  const updates = {};
  const allowed = ['title', 'genre', 'duration', 'rating', 'language', 'posterUrl', 'price', 'hall', 'showtimes', 'description', 'featured'];
  for (const key of allowed) {
    if (payload[key] !== undefined) {
      if (key === 'price' || key === 'rating') updates[key] = Number(payload[key]);
      else if (key === 'featured') updates[key] = Boolean(payload[key]);
      else if (key === 'showtimes' && Array.isArray(payload[key])) {
        updates[key] = payload[key].map((s) => String(s).trim()).filter(Boolean);
      } else updates[key] = typeof payload[key] === 'string' ? payload[key].trim() : payload[key];
    }
  }

  if (isMongoConnected()) {
    return Movie.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
  }

  const store = readLocalStore();
  const idx = store.movies.findIndex((m) => m._id === id);
  if (idx === -1) return null;
  store.movies[idx] = { ...store.movies[idx], ...updates, updatedAt: new Date().toISOString() };
  writeLocalStore(store);
  return store.movies[idx];
}

async function deleteMovie(id) {
  if (isMongoConnected()) {
    const deleted = await Movie.findByIdAndDelete(id).lean();
    if (deleted) {
      await Booking.deleteMany({ movieId: id });
    }
    return deleted;
  }

  const store = readLocalStore();
  const idx = store.movies.findIndex((m) => m._id === id);
  if (idx === -1) return null;
  const [deleted] = store.movies.splice(idx, 1);
  store.bookings = store.bookings.filter((b) => b.movieId !== id);
  writeLocalStore(store);
  return deleted;
}

async function getOccupiedSeats(movieId, showtime, excludeBookingId = null) {
  if (isMongoConnected()) {
    const query = { movieId, showtime, status: 'confirmed' };
    if (excludeBookingId) {
      query._id = { $ne: excludeBookingId };
    }
    const bookings = await Booking.find(query, 'seats').lean();
    return [...new Set(bookings.flatMap((b) => b.seats))];
  }

  const store = readLocalStore();
  const bookings = store.bookings.filter(
    (b) =>
      b.movieId === movieId &&
      b.showtime === showtime &&
      b.status === 'confirmed' &&
      b._id !== excludeBookingId
  );
  return [...new Set(bookings.flatMap((b) => b.seats))];
}

async function getBookings(filters = {}) {
  if (isMongoConnected()) {
    const query = {};
    if (filters.movieId) query.movieId = filters.movieId;
    if (filters.showtime) query.showtime = filters.showtime;
    if (filters.search && filters.search.trim()) {
      const rx = new RegExp(filters.search.trim(), 'i');
      query.$or = [
        { customerName: rx },
        { customerEmail: rx },
        { bookingCode: rx },
        { movieTitle: rx }
      ];
    }
    return Booking.find(query).sort({ createdAt: -1 }).lean();
  }

  const store = readLocalStore();
  let list = [...store.bookings];
  if (filters.movieId) list = list.filter((b) => b.movieId === filters.movieId);
  if (filters.showtime) list = list.filter((b) => b.showtime === filters.showtime);
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(
      (b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.bookingCode.toLowerCase().includes(q) ||
        b.movieTitle.toLowerCase().includes(q)
    );
  }
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function createBooking(payload) {
  const movie = await getMovieById(payload.movieId);
  if (!movie) {
    const err = new Error('Selected movie not found');
    err.statusCode = 404;
    throw err;
  }

  const seats = [...new Set((payload.seats || []).map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
  if (seats.length === 0) {
    const err = new Error('Please select at least one seat');
    err.statusCode = 400;
    throw err;
  }

  const occupied = await getOccupiedSeats(String(movie._id), payload.showtime);
  const conflict = seats.filter((s) => occupied.includes(s));
  if (conflict.length > 0) {
    const err = new Error(`Seat(s) already booked: ${conflict.join(', ')}`);
    err.statusCode = 409;
    throw err;
  }

  const bookingData = {
    bookingCode: generateBookingCode(),
    movieId: movie._id,
    movieTitle: movie.title,
    hall: movie.hall,
    showtime: payload.showtime,
    seats,
    totalPrice: movie.price * seats.length,
    customerName: payload.customerName.trim(),
    customerEmail: payload.customerEmail.trim(),
    customerPhone: payload.customerPhone.trim(),
    status: 'confirmed'
  };

  if (isMongoConnected()) {
    const created = await Booking.create(bookingData);
    return created.toObject();
  }

  const store = readLocalStore();
  const now = new Date().toISOString();
  const newBooking = { _id: generateId(), ...bookingData, createdAt: now, updatedAt: now };
  store.bookings.unshift(newBooking);
  writeLocalStore(store);
  return newBooking;
}

async function updateBooking(id, payload) {
  let existing;
  if (isMongoConnected()) {
    existing = await Booking.findById(id).lean();
  } else {
    const store = readLocalStore();
    existing = store.bookings.find((b) => b._id === id);
  }

  if (!existing) return null;

  const nextStatus = payload.status || existing.status;
  const nextSeats = Array.isArray(payload.seats) && payload.seats.length > 0
    ? [...new Set(payload.seats.map((s) => String(s).trim().toUpperCase()))]
    : existing.seats;

  if (nextStatus === 'confirmed') {
    const occupied = await getOccupiedSeats(String(existing.movieId), existing.showtime, String(existing._id));
    const conflict = nextSeats.filter((s) => occupied.includes(s));
    if (conflict.length > 0) {
      const err = new Error(`Cannot confirm — seat(s) already taken: ${conflict.join(', ')}`);
      err.statusCode = 409;
      throw err;
    }
  }

  const movie = await getMovieById(String(existing.movieId));
  const unitPrice = movie ? movie.price : Math.round(existing.totalPrice / Math.max(1, existing.seats.length));

  const updates = {
    customerName: payload.customerName !== undefined ? payload.customerName.trim() : existing.customerName,
    customerEmail: payload.customerEmail !== undefined ? payload.customerEmail.trim() : existing.customerEmail,
    customerPhone: payload.customerPhone !== undefined ? payload.customerPhone.trim() : existing.customerPhone,
    status: nextStatus,
    seats: nextSeats,
    totalPrice: unitPrice * nextSeats.length
  };

  if (isMongoConnected()) {
    return Booking.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
  }

  const store = readLocalStore();
  const idx = store.bookings.findIndex((b) => b._id === id);
  store.bookings[idx] = { ...store.bookings[idx], ...updates, updatedAt: new Date().toISOString() };
  writeLocalStore(store);
  return store.bookings[idx];
}

async function deleteBooking(id) {
  if (isMongoConnected()) {
    return Booking.findByIdAndDelete(id).lean();
  }

  const store = readLocalStore();
  const idx = store.bookings.findIndex((b) => b._id === id);
  if (idx === -1) return null;
  const [deleted] = store.bookings.splice(idx, 1);
  writeLocalStore(store);
  return deleted;
}

module.exports = {
  ensureSeedData,
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  getOccupiedSeats,
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking
};
