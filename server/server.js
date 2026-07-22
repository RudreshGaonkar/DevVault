require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./src/config/db');
const logger = require('./src/config/logger');
const globalErrorHandler = require('./src/middleware/errorHandler');

// Route imports
const authRoutes = require('./src/routes/authRoutes');
const projectRoutes = require('./src/routes/projectRoutes');
const secretRoutes = require('./src/routes/secretRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const externalRoutes = require('./src/routes/externalRoutes');
const userRoutes = require('./src/routes/userRoutes');
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();

// 1) GLOBAL MIDDLEWARES
app.use(helmet()); // Security headers
app.use(cors()); // CORS
app.use(express.json()); // Body parser

// Logging with Morgan & Winston
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// 2) ROUTES
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/secrets', secretRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/external', externalRoutes);
app.use('/api/v1/users', userRoutes);

// Undefined routes
app.use((req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
});

// 3) GLOBAL ERROR HANDLER
app.use(globalErrorHandler);

// 4) DB CONNECTION & SERVER START
const PORT = process.env.PORT || 5000;

// Execute the database connection globally. 
// Vercel Serverless Functions will cache this connection between warm invocations.
connectDB();

// 5) EXECUTION LOGIC (Local vs. Serverless)

// If executed directly (e.g., node server.js or nodemon locally)
if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  });
}

// Global Rejection Handler
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...', { error: err.message, stack: err.stack });
});

// Vercel Serverless Export
module.exports = app;
