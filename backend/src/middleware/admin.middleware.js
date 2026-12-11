const AppError = require('../utils/AppError');

/**
 * Restricts route access to users with the 'admin' role.
 */
const authorizeAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Access denied. Admin privileges required.', 403));
  }
  next();
};

module.exports = authorizeAdmin;

