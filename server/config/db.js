const mongoose = require('mongoose');

const dbState = {
  connected: false,
};

const connectDb = async () => {
  mongoose.set('strictQuery', false);
  mongoose.set('bufferCommands', false);
  mongoose.set('bufferTimeoutMS', 0);

  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGO_URI not found in environment variables');
    console.warn('Available env vars:', Object.keys(process.env).filter(k => k.includes('MONGO') || k.includes('PORT') || k.includes('OPEN')));
    dbState.connected = false;
    return;
  }

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    dbState.connected = true;
    console.log('✓ MongoDB connected successfully');
  } catch (error) {
    dbState.connected = false;
    console.error('✗ MongoDB connection failed:', error.message);
    console.warn('Warning: Backend will continue without database connection');
  }
};

module.exports = {
  connectDb,
  dbState,
};
