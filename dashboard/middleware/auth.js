/**
 * Authentication Middleware
 * Protects routes and extracts user information from JWT tokens
 */

const jwt = require('jsonwebtoken');

// Secret key for JWT (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'smart-agriculture-secret-key-2026';

/**
 * Verify JWT token and attach user to request
 */
const authenticateToken = (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ 
                error: 'Access denied',
                message: 'No authentication token provided' 
            });
        }

        // Verify token
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ 
                    error: 'Invalid token',
                    message: 'Token is invalid or expired' 
                });
            }

            // Attach user info to request
            req.user = user;
            next();
        });

    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
};

/**
 * Generate JWT token for user
 */
const generateToken = (user) => {
    const payload = {
        userId: user._id || user.userId,
        email: user.email,
        name: user.name,
        city: user.city,
        role: user.role || 'farmer'
    };

    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            jwt.verify(token, JWT_SECRET, (err, user) => {
                if (!err) {
                    req.user = user;
                }
            });
        }
        next();
    } catch (error) {
        next();
    }
};

/**
 * Role-based authorization middleware
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: 'Insufficient permissions',
                message: `This action requires one of these roles: ${roles.join(', ')}` 
            });
        }

        next();
    };
};

module.exports = {
    authenticateToken,
    generateToken,
    optionalAuth,
    authorize,
    JWT_SECRET
};
