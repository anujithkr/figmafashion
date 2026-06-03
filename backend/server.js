import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

// Load environment variables
dotenv.config();

// Establish connection to MongoDB Atlas database
connectDB();

// Fetch port details
const PORT = process.env.PORT || 5000;

// Spin up server listener
const server = app.listen(PORT, () => {
  console.log(`[Server] running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections (e.g. invalid DB credentials)
process.on('unhandledRejection', (err, promise) => {
  console.error(`[Fatal Error] Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

// Handle system signals for clean server teardown
process.on('SIGTERM', () => {
  console.info('[SIGTERM] Shutting down server gracefully');
  server.close(() => {
    console.log('[Server] Process terminated');
  });
});
