const logger = require('../config/logger');

/**
 * Global Error Handling Middleware
 */
const globalErrorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = { ...err, message: err.message, name: err.name, code: err.code };

  // Error Transformation Layer
  if (error.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(el => el.message);
    error.message = `Invalid input data. ${errors.join('. ')}`;
    error.isOperational = true;
    error.statusCode = 400;
  }
  
  if (error.code === 11000) {
    const value = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/)[0] : 'Duplicate field';
    error.message = `Duplicate field value: ${value}. Please use another value!`;
    error.isOperational = true;
    error.statusCode = 400;
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    error.message = 'Invalid or expired token. Please log in again!';
    error.isOperational = true;
    error.statusCode = 401;
  }

  // Log the operational or programmatic error
  if (!error.isOperational) {
    logger.error(`500 - ${error.message} - [Path: ${req.originalUrl}]`, {
      stack: err.stack,
      method: req.method,
      ip: req.ip
    });
  } else {
    logger.warn(`${error.statusCode} - ${error.message} - [Path: ${req.originalUrl}]`);
  }

  // Development Response
  if (process.env.NODE_ENV === 'development') {
    return res.status(error.statusCode).json({
      status: error.status,
      error: error,
      message: error.message,
      stack: err.stack
    });
  }

  // Production Response
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      status: error.status,
      message: error.message
    });
  }

  // Programming or other unknown errors: don't leak details
  return res.status(500).json({
    status: 'error',
    message: 'Something went very wrong!'
  });
};

module.exports = globalErrorHandler;
