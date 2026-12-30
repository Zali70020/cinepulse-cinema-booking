const mongoose = require('mongoose');

let usingMongo = false;

async function connectDB() {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!uri) {
    usingMongo = false;
    console.log('ℹ️  MONGO_URI not set — running with built-in local JSON database (server/data/store.json).');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    usingMongo = true;
    console.log(`✅ Connected to MongoDB: ${mongoose.connection.host}`);
    return true;
  } catch (err) {
    usingMongo = false;
    console.warn(`⚠️  MongoDB connection failed (${err.message}). Falling back to local JSON database.`);
    return false;
  }
}

function isMongoConnected() {
  return usingMongo && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isMongoConnected };
