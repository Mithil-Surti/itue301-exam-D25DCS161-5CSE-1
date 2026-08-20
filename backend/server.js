const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Load environment variables from backend/.env
require('dotenv').config({ path: path.join(__dirname, '.env') });

const requestLogger = require('./middleware/requestLogger');
const bookRouter = require('./routes/books');
const borrowingRouter = require('./routes/borrowings');
const demoRouter = require('./routes/demo');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React app can communicate with the backend
app.use(cors());

// Enable JSON request handling
app.use(express.json());

// Apply Request Logger globally
app.use(requestLogger);

// Register API Routes
app.use('/api/v1/books', bookRouter);
app.use('/api/v1/borrowings', borrowingRouter);
app.use('/api/v1/demo', demoRouter);

// Basic base route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Library Book Management API is running',
    mongodbConnected: mongoose.connection.readyState === 1
  });
});

// Connect to MongoDB
const mongoUri = process.env.MONGO_URI;
if (mongoUri) {
  console.log('Attempting to connect to MongoDB...');
  mongoose.connect(mongoUri)
    .then(() => {
      console.log('Successfully connected to MongoDB.');
    })
    .catch((err) => {
      console.error('MongoDB connection failed. Falling back to in-memory database mode.');
      console.error(err.message);
    });
} else {
  console.log('MONGO_URI not found in env variables. Operating in In-Memory Database fallback mode.');
}

// Global Error Handling Middleware (must be the last middleware)
app.use((err, req, res, next) => {
  console.error('[Error Middleware]:', err.stack || err.message || err);
  
  // Return structured JSON and do not expose raw error stacks to client
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  console.log(`Access backend at: http://localhost:${PORT}`);
});
