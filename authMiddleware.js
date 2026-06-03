const jwt = require('jsonwebtoken');
const config = require('./config');

/**
 * Middleware to verify JWT token and protect routes
 * Expects Authorization header with format: "Bearer <token>"
 */
const authenticateToken = (req, res, next) => {
  // Get token from Authorization header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  // Check if token exists
  if (!token) {
    return res.status(401).json({ 
      error: 'Access denied. No token provided.' 
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);
    
    // Attach user info to request object
    req.user = decoded;
    
    // Continue to next middleware or route handler
    next();
  } catch (error) {
    // Token is invalid or expired
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token has expired. Please login again.' 
      });
    }
    
    return res.status(403).json({ 
      error: 'Invalid token.' 
    });
  }
};

module.exports = authenticateToken;
