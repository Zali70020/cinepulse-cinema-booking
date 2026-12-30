const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');

// READ all movies (supports ?search= & ?genre=)
router.get('/', async (req, res, next) => {
  try {
    const movies = await dataService.getMovies({
      search: req.query.search,
      genre: req.query.genre
    });
    res.json(movies);
  } catch (err) {
    next(err);
  }
});

// READ single movie by ID
router.get('/:id', async (req, res, next) => {
  try {
    const movie = await dataService.getMovieById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    res.json(movie);
  } catch (err) {
    next(err);
  }
});

// CREATE a new movie (Admin)
router.post('/', async (req, res, next) => {
  try {
    const { title, genre, duration, price } = req.body;
    if (!title || !genre || !duration || !price) {
      return res.status(400).json({ message: 'Title, genre, duration, and price are required' });
    }
    const created = await dataService.createMovie(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// UPDATE an existing movie (Admin)
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await dataService.updateMovie(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Movie not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE a movie (Admin)
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await dataService.deleteMovie(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Movie not found' });
    res.json({ message: 'Movie deleted successfully', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
