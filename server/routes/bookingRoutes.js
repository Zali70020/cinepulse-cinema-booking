const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

// READ occupied seats for a movie + showtime
router.get('/occupied', async (req, res, next) => {
  try {
    const { movieId, showtime } = req.query;
    if (!movieId || !showtime) {
      return res.status(400).json({ message: 'movieId and showtime are required' });
    }
    const seats = await dataService.getOccupiedSeats(movieId, showtime);
    res.json({ seats });
  } catch (err) {
    next(err);
  }
});

// READ all bookings (supports ?search= & ?movieId= & ?showtime=)
router.get('/', async (req, res, next) => {
  try {
    const bookings = await dataService.getBookings({
      search: req.query.search,
      movieId: req.query.movieId,
      showtime: req.query.showtime
    });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

// CREATE a booking
router.post('/', async (req, res, next) => {
  try {
    const { movieId, showtime, seats, customerName, customerEmail, customerPhone } = req.body;
    if (!movieId || !showtime || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'movieId, showtime, and at least one seat are required' });
    }
    if (!customerName || !customerEmail || !customerPhone) {
      return res.status(400).json({ message: 'Customer name, email, and phone are required' });
    }
    const created = await dataService.createBooking(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// UPDATE a booking (edit customer info or status)
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await dataService.updateBooking(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Booking not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE a booking (frees seats)
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await dataService.deleteBooking(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking deleted successfully', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
