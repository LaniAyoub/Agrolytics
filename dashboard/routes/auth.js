/**
 * Authentication Routes
 * Handles user registration, login, and profile management
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const { ObjectId } = require('mongodb');
const { generateToken, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Will be set by server.js after MongoDB connection
let db;

const setDatabase = (database) => {
    db = database;
};

/**
 * Register new user
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
    try {
        const { email, password, name, city, farmZone, phone } = req.body;

        // Validation
        if (!email || !password || !name || !city) {
            return res.status(400).json({ 
                error: 'Missing required fields',
                required: ['email', 'password', 'name', 'city']
            });
        }

        // Check if user already exists
        const existingUser = await db.collection('users').findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ 
                error: 'User already exists',
                message: 'An account with this email already exists' 
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user document
        const newUser = {
            email: email.toLowerCase(),
            password: hashedPassword,
            name,
            city,
            farmZone: farmZone || null,
            phone: phone || null,
            role: 'farmer',
            createdAt: new Date(),
            lastLogin: null,
            isActive: true
        };

        // Insert user
        const result = await db.collection('users').insertOne(newUser);
        
        // Generate token
        const user = { ...newUser, _id: result.insertedId };
        delete user.password; // Don't send password back
        
        const token = generateToken(user);

        console.log('✅ New user registered:', email, '-', city);

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                userId: user._id,
                email: user.email,
                name: user.name,
                city: user.city,
                farmZone: user.farmZone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

/**
 * Login user
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ 
                error: 'Missing credentials',
                required: ['email', 'password']
            });
        }

        // Find user
        const user = await db.collection('users').findOne({ 
            email: email.toLowerCase() 
        });

        if (!user) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'Email or password is incorrect' 
            });
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(403).json({ 
                error: 'Account disabled',
                message: 'Your account has been disabled. Contact support.' 
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                error: 'Invalid credentials',
                message: 'Email or password is incorrect' 
            });
        }

        // Update last login
        await db.collection('users').updateOne(
            { _id: user._id },
            { $set: { lastLogin: new Date() } }
        );

        // Generate token
        delete user.password;
        const token = generateToken(user);

        console.log('✅ User logged in:', email, '-', user.city);

        res.json({
            message: 'Login successful',
            token,
            user: {
                userId: user._id,
                email: user.email,
                name: user.name,
                city: user.city,
                farmZone: user.farmZone,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

/**
 * Get current user profile
 * GET /api/auth/me
 */
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await db.collection('users').findOne(
            { _id: new ObjectId(req.user.userId) },
            { projection: { password: 0 } }
        );

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            user: {
                userId: user._id,
                email: user.email,
                name: user.name,
                city: user.city,
                farmZone: user.farmZone,
                phone: user.phone,
                role: user.role,
                createdAt: user.createdAt,
                lastLogin: user.lastLogin
            }
        });

    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

/**
 * Update user profile
 * PUT /api/auth/profile
 */
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { name, phone, farmZone } = req.body;

        const updates = {};
        if (name) updates.name = name;
        if (phone) updates.phone = phone;
        if (farmZone) updates.farmZone = farmZone;
        updates.updatedAt = new Date();

        await db.collection('users').updateOne(
            { _id: new ObjectId(req.user.userId) },
            { $set: updates }
        );

        res.json({ 
            message: 'Profile updated successfully',
            updates 
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * Change password
 * POST /api/auth/change-password
 */
router.post('/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ 
                error: 'Missing required fields',
                required: ['currentPassword', 'newPassword']
            });
        }

        // Get user with password
        const user = await db.collection('users').findOne({ 
            _id: new ObjectId(req.user.userId)
        });

        // Verify current password
        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                error: 'Invalid password',
                message: 'Current password is incorrect' 
            });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        await db.collection('users').updateOne(
            { _id: user._id },
            { $set: { password: hashedPassword, updatedAt: new Date() } }
        );

        console.log('✅ Password changed for user:', user.email);

        res.json({ message: 'Password changed successfully' });

    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

module.exports = { router, setDatabase };
