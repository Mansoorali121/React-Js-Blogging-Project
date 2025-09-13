const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid.' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Account has been deactivated.' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    res.status(401).json({ message: 'Token is not valid.' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized access.' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Middleware for users who can write (user or admin, not visitor)
const writerAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (!['user', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. You need writer privileges to perform this action. Please contact an administrator to upgrade your account.' 
      });
    }
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized access.' });
  }
};

// Middleware for user management (only admins can manage other users)
const userManagementAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {});
    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required for user management.' });
    }
    
    next();
  } catch (error) {
    res.status(401).json({ message: 'Unauthorized access.' });
  }
};

// Check if user has minimum role level
const requireRole = (minRole) => {
  const roleHierarchy = { 'visitor': 0, 'user': 1, 'admin': 2 };
  
  return async (req, res, next) => {
    try {
      await auth(req, res, () => {});
      
      const userLevel = roleHierarchy[req.user.role] || 0;
      const requiredLevel = roleHierarchy[minRole] || 0;
      
      if (userLevel < requiredLevel) {
        return res.status(403).json({ 
          message: `Access denied. ${minRole} privileges or higher required.` 
        });
      }
      
      next();
    } catch (error) {
      res.status(401).json({ message: 'Unauthorized access.' });
    }
  };
};

module.exports = { auth, adminAuth, optionalAuth, writerAuth, userManagementAuth, requireRole };
