require("dotenv").config({ path: __dirname + "/.env" });
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const net = require('net');
const { connectDb, dbState } = require('./config/db');
const aqiRoutes = require('./routes/aqiRoutes');
const historyRoutes = require('./routes/historyRoutes');
const userRoutes = require('./routes/userRoutes');

// Log environment variables for debugging
console.log('Environment loaded:');
console.log('- PORT:', process.env.PORT || '5000 (default)');
console.log('- MONGO_URI:', process.env.MONGO_URI ? 'Set' : 'NOT SET');
console.log('- OPENWEATHER_API_KEY:', process.env.OPENWEATHER_API_KEY ? 'Set (' + process.env.OPENWEATHER_API_KEY.substring(0, 5) + '...)' : 'NOT SET');
console.log('');

// Function to check if port is available
function checkPortAvailability(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, '127.0.0.1', () => {
      server.close();
      resolve(true);
    });
    server.on('error', () => {
      resolve(false);
    });
  });
}

// Initialize database connection
async function initializeServer() {
  try {
    console.log('Initializing BreathAware server...');
    await connectDb();

    const app = express();
    const clientPath = path.join(__dirname, '../client');

    app.use(cors());
    app.use(express.json());
    app.use(express.static(clientPath));

    app.use('/api/aqi', aqiRoutes);
    app.use('/api/history', historyRoutes);
    app.use('/api/user', userRoutes);

    app.get('/', (req, res) => {
      res.sendFile(path.join(clientPath, 'index.html'));
    });

    app.get('*', (req, res) => {
      const requestPath = path.join(clientPath, req.path);
      if (fs.existsSync(requestPath)) {
        return res.sendFile(requestPath);
      }
      res.sendFile(path.join(clientPath, 'index.html'));
    });

    const PORT = process.env.PORT || 5000;

    // Check if port is available
    const isPortAvailable = await checkPortAvailability(PORT);
    if (!isPortAvailable) {
      console.error(`✗ Port ${PORT} is already in use.`);
      console.log('Suggestions:');
      console.log(`  - Stop the existing server: Find and kill the process using port ${PORT}`);
      console.log(`  - Use a different port: Set PORT environment variable (e.g., PORT=5001 npm start)`);
      console.log(`  - Check running processes: netstat -ano | findstr :${PORT}`);
      process.exit(1);
    }

    // Start server
    const server = app.listen(PORT, () => {
      console.log('✓ BreathAware backend is running successfully!');
      console.log(`  - Server: http://localhost:${PORT}`);
      console.log(`  - MongoDB: ${dbState.connected ? 'Connected' : 'Disconnected'}`);
      console.log(`  - API: Ready`);
      console.log('');
      console.log('Available endpoints:');
      console.log(`  - GET /api/aqi?lat=<lat>&lon=<lon>`);
      console.log(`  - GET /api/history`);
      console.log(`  - POST /api/user`);
      console.log('');
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`✗ Failed to start server: Port ${PORT} is already in use.`);
        console.log('Please stop the existing server or use a different port.');
      } else {
        console.error('✗ Server error:', error.message);
      }
      process.exit(1);
    });

    // Graceful shutdown
    process.on('SIGINT', () => {
      console.log('\nShutting down server gracefully...');
      server.close(() => {
        console.log('✓ Server closed.');
        process.exit(0);
      });
    });

    process.on('SIGTERM', () => {
      console.log('\nShutting down server gracefully...');
      server.close(() => {
        console.log('✓ Server closed.');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('✗ Failed to initialize server:', error.message);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('✗ Uncaught Exception:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('✗ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
initializeServer();
