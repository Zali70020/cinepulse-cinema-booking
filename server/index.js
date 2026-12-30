require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, isMongoConnected } = require('./config/db');
const { ensureSeedData } = require('./services/dataService');
const movieRoutes = require('./routes/movieRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: isMongoConnected() ? 'MongoDB (Mongoose)' : 'Local JSON Store (Fallback)',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/movies', movieRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((err, req, res, next) => {
  const status = err.statusCode || (err.name === 'CastError' ? 400 : 500);
  res.status(status).json({
    message: err.message || 'Internal Server Error'
  });
});

async function startServer() {
  await connectDB();
  await ensureSeedData();
  app.listen(PORT, () => {
    console.log(`🎬 CinePulse API server running on http://localhost:${PORT}`);
  });
}

startServer();
