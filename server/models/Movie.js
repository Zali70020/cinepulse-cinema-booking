const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    rating: { type: Number, default: 8.0, min: 0, max: 10 },
    language: { type: String, default: 'English', trim: true },
    posterUrl: { type: String, default: '' },
    price: { type: Number, required: true, min: 100 },
    hall: { type: String, default: 'Hall 1 (Dolby Atmos)', trim: true },
    showtimes: { type: [String], default: ['02:30 PM', '06:00 PM', '09:30 PM'] },
    description: { type: String, default: '' },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
