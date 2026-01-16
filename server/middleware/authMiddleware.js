/**
 * Authentication middleware
 * Verifies JWT tokens and sets user ID on request
 */

const jwt = require('jsonwebtoken');

// JWT secret key
const JWT_SECRET = process.env.JWT_SECRET || 'exam-bridge-secret-key';

/**
 * Middleware to verify JWT token
 */
const authMiddleware = (req, res, next) => {
  try {
    // Get token from authorization header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.user = decoded; // Set user object with id and role
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Export with both names for compatibility
module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.authenticateToken = authMiddleware;