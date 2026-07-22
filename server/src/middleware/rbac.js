const logger = require('../config/logger');

/**
 * Middleware factory for Role-Based Access Control
 * @param {...string} roles - List of allowed roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    // req.user is populated by the 'protect' middleware
    if (!roles.includes(req.user.role)) {
      logger.warn(`Permission Denied: User ${req.user.email} (Role: ${req.user.role}) attempted to access restricted resource.`);
      return res.status(403).json({
        status: 'fail',
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};

module.exports = { restrictTo };
