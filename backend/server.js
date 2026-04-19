const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/database');
const logsRouter = require('./routes/logs');
const authRouter = require('./routes/auth');
const passport = require('./config/passport');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to database and seed initial admin user
connectDB().then(() => {
  const seedAdmin = require('./scripts/seedAdmin');
  seedAdmin();
});

// Middleware setup
app.use(cors({
  origin: true, // Allow any origin
  credentials: true, // Allow cookies and authorization headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With']
})); // Enable cross-origin requests
app.use(express.json({ limit: '10mb' })); // Parse JSON request bodies with size limit

// Initialize Passport for authentication
app.use(passport.initialize());

// API routes
app.use('/auth', authRouter); // Authentication routes (login, signup, etc.)
app.use('/logs', logsRouter); // Log management routes (ingest, query, delete)

// Health check endpoint for monitoring
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});